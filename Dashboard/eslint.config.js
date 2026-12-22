import js from '@eslint/js'
import { readFileSync } from 'node:fs'
import globals from 'globals'
import { join } from 'node:path'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

const noGlobalPlotPopupContext = {
  meta: {
    type: 'problem',
    docs: { description: 'keep global year, harvest, and scenario context out of plot popups' },
    schema: [],
    messages: {
      noGlobalContext: 'Keep the plot popup focused on plot values; show year, harvest, and scenario context in the map controls instead.',
    },
  },
  create(context) {
    const forbidden = /\b(year|harvest|scenario)\b/i
    return {
      JSXIdentifier(node) {
        if (forbidden.test(node.name)) context.report({ node, messageId: 'noGlobalContext' })
      },
      JSXText(node) {
        if (forbidden.test(node.value)) context.report({ node, messageId: 'noGlobalContext' })
      },
    }
  },
}

const noScenarioNameInSeasonalPieTooltip = {
  meta: {
    type: 'problem',
    docs: { description: 'keep the mobile seasonal pie tooltip focused on the crop period' },
    schema: [],
    messages: {
      cropPeriodOnly: 'Show only the active crop period in this tooltip; use active.label and remove the scenario group name.',
    },
  },
  create(context) {
    return {
      JSXElement(node) {
        const className = node.openingElement.attributes.find((attribute) =>
          attribute.type === 'JSXAttribute' && attribute.name.name === 'className',
        )
        if (className?.type !== 'JSXAttribute' || className.value?.type !== 'Literal' || className.value.value !== 'seasonal-pie-tooltip-name') return
        const referencesScenarioName = (child) => {
          if (child.type === 'Identifier' && child.name === 'name') return true
          return (context.sourceCode.visitorKeys[child.type] ?? []).some((key) => {
            const value = child[key]
            return Array.isArray(value) ? value.some((item) => item && referencesScenarioName(item)) : value && referencesScenarioName(value)
          })
        }
        if (referencesScenarioName(node)) context.report({ node, messageId: 'cropPeriodOnly' })
      },
    }
  },
}

const noSourceComments = {
  meta: {
    type: 'suggestion',
    docs: { description: 'keep source intent clear through code rather than comments' },
    schema: [],
    messages: {
      removeComment: 'Remove this comment and express the intent through clear names, structure, or executable documentation.',
    },
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          context.report({ loc: comment.loc, messageId: 'removeComment' })
        }
      },
    }
  },
}

const requireQuantityFormatting = {
  meta: {
    type: 'problem',
    docs: { description: 'attach percentage signs to their numeric values while preserving named-unit spacing' },
    schema: [],
    messages: {
      formatQuantity: 'Use formatQuantity(value, unit); it attaches % to the value and keeps spaces for units such as “điểm %”.',
    },
  },
  create(context) {
    const unitName = (node) => {
      if (node?.type === 'Identifier') return node.name
      if (node?.type === 'MemberExpression') return node.computed ? node.property.value : node.property.name
      if (node?.type === 'CallExpression') return unitName(node.callee)
      return ''
    }
    const isUnitExpression = (node) => /unit$/i.test(unitName(node))
    return {
      TemplateLiteral(node) {
        const hasSpacedUnit = node.expressions.some((expression, index) =>
          /^\s+$/.test(node.quasis[index].value.raw) && isUnitExpression(expression),
        )
        const hasSpacedPercent = node.expressions.some((_, index) =>
          /^\s+%/.test(node.quasis[index + 1]?.value.raw ?? ''),
        )
        if (hasSpacedUnit || hasSpacedPercent) context.report({ node, messageId: 'formatQuantity' })
      },
      JSXText(node) {
        if (!/^\s+%/.test(node.value)) return
        const siblings = node.parent.children
        const index = siblings.indexOf(node)
        const previous = siblings[index - 1]
        if (previous?.type === 'JSXElement' || previous?.type === 'JSXExpressionContainer') {
          context.report({ node, messageId: 'formatQuantity' })
        }
      },
    }
  },
}

const noPerChartTooltipLabelDeduplication = {
  meta: {
    type: 'problem',
    docs: { description: 'keep tooltip label de-duplication in the shared ChartInfo component' },
    schema: [],
    messages: {
      useSharedDeduplication: 'Remove this per-chart label suppression; ChartInfo should omit the row label automatically when it matches the tooltip heading.',
    },
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name.type === 'JSXIdentifier' && node.name.name === 'hideEntryLabel') {
          context.report({ node, messageId: 'useSharedDeduplication' })
        }
      },
    }
  },
}

const requireAbbreviationPopupRightAndBelowCursor = {
  meta: {
    type: 'problem',
    docs: { description: 'place abbreviation popups to the right and below the cursor' },
    schema: [],
    messages: {
      rightAndBelow: 'Place the abbreviation popup to the right and below the cursor with pointer.x + 14 and pointer.y + 14; keep edge handling so it stays in the viewport.',
    },
  },
  create(context) {
    const isOffset = (node, axis) => node?.type === 'BinaryExpression'
      && node.operator === '+'
      && node.left?.type === 'MemberExpression'
      && node.left.object?.name === 'pointer'
      && node.left.property?.name === axis
      && node.right?.type === 'Literal'
      && node.right.value === 14
    let hasRightOffset = false
    let hasBelowOffset = false

    return {
      VariableDeclarator(node) {
        if (node.id.type !== 'Identifier') return
        if (node.id.name === 'right' && isOffset(node.init, 'x')) hasRightOffset = true
        if (node.id.name === 'top' && node.init?.type === 'ConditionalExpression' && isOffset(node.init.consequent, 'y')) hasBelowOffset = true
      },
      'Program:exit'(node) {
        if (!hasRightOffset || !hasBelowOffset) context.report({ node, messageId: 'rightAndBelow' })
      },
    }
  },
}

const requireFilteredSeasonalChartData = {
  meta: {
    type: 'problem',
    docs: { description: 'filter seasonal chart categories that have no value in any selected scenario' },
    schema: [],
    messages: {
      useSharedFilter: 'Pass chartData built with pointsWithSharedData(...) so categories with no values in any selected scenario are omitted.',
    },
  },
  create(context) {
    return {
      JSXOpeningElement(node) {
        if (node.name.type !== 'JSXIdentifier' || node.name.name !== 'ComposedChart') return
        const data = node.attributes.find((attribute) => attribute.type === 'JSXAttribute' && attribute.name.type === 'JSXIdentifier' && attribute.name.name === 'data')
        if (data?.type !== 'JSXAttribute' || data.value?.type !== 'JSXExpressionContainer' || data.value.expression.type !== 'Identifier' || data.value.expression.name !== 'chartData') {
          context.report({ node: data ?? node, messageId: 'useSharedFilter' })
        }
      },
    }
  },
}

const requireStickyEconomicGroupHeadings = {
  meta: {
    type: 'problem',
    docs: { description: 'keep economic pivot group titles and AWD labels aligned at opposite table edges' },
    schema: [],
    messages: {
      pinTitleAndAwd: 'Wrap group text in .economic-pivot-group-title and its AWD label in .economic-pivot-group-awd so both stay aligned with the group row edges.',
    },
  },
  create(context) {
    const className = (node) => node.type === 'JSXOpeningElement'
      ? node.attributes.find((attribute) => attribute.type === 'JSXAttribute' && attribute.name.type === 'JSXIdentifier' && attribute.name.name === 'className')
      : null
    const hasClass = (node, name) => {
      const attribute = className(node)
      return attribute?.type === 'JSXAttribute' && attribute.value?.type === 'Literal' && attribute.value.value.split(/\s+/).includes(name)
    }
    const findClasses = (node, found) => {
      if (hasClass(node, 'economic-pivot-group-title')) found.title = true
      if (hasClass(node, 'economic-pivot-group-awd')) found.awd = true
      for (const key of context.sourceCode.visitorKeys[node.type] ?? []) {
        const value = node[key]
        if (Array.isArray(value)) value.forEach((child) => child && findClasses(child, found))
        else if (value) findClasses(value, found)
      }
    }
    return {
      JSXElement(node) {
        if (node.openingElement.name.type !== 'JSXIdentifier' || node.openingElement.name.name !== 'tr' || !hasClass(node.openingElement, 'economic-group-heading')) return
        const found = { title: false, awd: false }
        findClasses(node, found)
        if (!found.title || !found.awd) context.report({ node: node.openingElement, messageId: 'pinTitleAndAwd' })
      },
    }
  },
}

const requireFullWidthJustifiedCopy = {
  meta: {
    type: 'problem',
    docs: { description: 'let justified home and page copy use the full content width' },
    schema: [],
    messages: {
      useContentWidth: 'Set .home-about-copy, .intro .page-description, and .map-description to max-width: none and text-align: justify so they reach their content container edges.',
    },
  },
  create(context) {
    const homeStylesheet = readFileSync(join(process.cwd(), 'src/styles/home.css'), 'utf8')
    const homeCopyRule = homeStylesheet.match(/\.home-about-inner\s*>\s*p\.home-about-copy\s*\{([^}]*)\}/)?.[1] ?? ''
    const pageHelpStylesheet = readFileSync(join(process.cwd(), 'src/styles/page-help.css'), 'utf8')
    const pageDescriptionRule = pageHelpStylesheet.match(/\.intro\s+\.page-description\s*\{([^}]*)\}/)?.[1] ?? ''
    const usesFullWidthHomeCopy = /\bmax-width:\s*none\s*;/.test(homeCopyRule)
      && /\btext-align:\s*justify\s*;/.test(homeCopyRule)
    const usesFullWidthPageDescription = /\bmax-width:\s*none\s*;/.test(pageDescriptionRule)
      && /\btext-align:\s*justify\s*;/.test(pageDescriptionRule)
    return {
      Program(node) {
        if (!usesFullWidthHomeCopy || !usesFullWidthPageDescription) context.report({ node, messageId: 'useContentWidth' })
      },
    }
  },
}

const starFarmPlugin = {
  rules: {
    'no-global-plot-popup-context': noGlobalPlotPopupContext,
    'no-scenario-name-in-seasonal-pie-tooltip': noScenarioNameInSeasonalPieTooltip,
    'no-source-comments': noSourceComments,
    'require-quantity-formatting': requireQuantityFormatting,
    'no-per-chart-tooltip-label-deduplication': noPerChartTooltipLabelDeduplication,
    'require-abbreviation-popup-right-and-below-cursor': requireAbbreviationPopupRightAndBelowCursor,
    'require-filtered-seasonal-chart-data': requireFilteredSeasonalChartData,
    'require-sticky-economic-group-headings': requireStickyEconomicGroupHeadings,
    'require-full-width-justified-copy': requireFullWidthJustifiedCopy,
  },
}

export default defineConfig([
  globalIgnores(['dist', 'coverage', '.cache', '.vercel', 'test-results']),
  {
    files: ['**/*.{ts,tsx,js,mjs}'],
    plugins: { 'star-farm': starFarmPlugin },
    rules: {
      'star-farm/no-source-comments': 'error',
      'star-farm/no-per-chart-tooltip-label-deduplication': 'error',
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: { 'star-farm/require-quantity-formatting': 'error' },
  },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    files: ['src/shared/seasonalData.ts'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{
          regex: '^\\.{1,2}/(?:.*/)?[^./]+$',
          message: 'Use explicit file extensions for relative imports loaded by Node in data:scenarios.',
        }],
      }],
    },
  },
  {
    files: ['src/components/ScenarioAbbreviations.tsx'],
    rules: { 'star-farm/require-abbreviation-popup-right-and-below-cursor': 'error' },
  },
  {
    files: ['src/features/map/Scenario*ComparisonPage.tsx'],
    rules: {
      'no-restricted-syntax': ['error', {
        selector: 'JSXOpeningElement:has(JSXAttribute[name.name="id"][value.value=/-data-comparison$/]):not(:has(JSXAttribute[name.name="className"][value.value=/\\beconomic-comparison-page\\b/]))',
        message: 'Use economic-comparison-page on the comparison page root to preserve spacing above the footer on every tab.',
      }, {
        selector: 'VariableDeclarator[id.name=/money|currency/i] > NewExpression[callee.object.name="Intl"][callee.property.name="NumberFormat"] > ObjectExpression > Property[key.name="maximumFractionDigits"][value.value=0]',
        message: 'Use seasonalNumber for comparison amounts so only VND rounds to whole units.',
      }, ...['Bar', 'Line'].map(kind => ({
        selector: `JSXElement[openingElement.name.name="${kind}Chart"] > JSXElement > JSXOpeningElement[name.name="Tooltip"]:not(:has(JSXAttribute[name.name="cursor"][value.expression.name="${kind.toUpperCase()}_CURSOR"]))`,
        message: `Use cursor={${kind.toUpperCase()}_CURSOR} from chartStyles for comparison charts.`,
      }))],
    },
  },
  {
    files: ['src/features/map/PlotMapPopup.tsx'],
    rules: { 'star-farm/no-global-plot-popup-context': 'error' },
  },
  {
    files: ['src/features/map/ModelSeasonsMapPage.tsx'],
    rules: {
      'no-restricted-syntax': ['error', {
        selector: 'VariableDeclarator[id.name="legendNumber"][init.callee.property.name="NumberFormat"]:not(:has(Property[key.name="useGrouping"][value.value=false]))',
        message: 'Set useGrouping to false so map legend ticks display 7079 without a thousands separator.',
      }],
    },
  },
  {
    files: ['src/features/home/HomePage.tsx'],
    rules: {
      'star-farm/require-full-width-justified-copy': 'error',
    },
  },
  {
    files: ['src/components/PageDescription.tsx'],
    rules: { 'star-farm/require-full-width-justified-copy': 'error' },
  },
  {
    files: ['src/features/map/MapPage.tsx', 'src/features/map/SoilMapShell.tsx'],
    rules: { 'star-farm/require-full-width-justified-copy': 'error' },
  },
  {
    files: ['tests/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
])
