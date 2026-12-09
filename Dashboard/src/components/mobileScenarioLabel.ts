export function mobileScenarioLabel(label: string) {
  if (/1M5R/i.test(label)) return '1M5R'
  return label.replace(/Business As Usual|Canh tác như thường lệ/gi, 'BAU')
}
