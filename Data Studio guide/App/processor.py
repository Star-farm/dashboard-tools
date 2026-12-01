"""CSV merging and bilingual Dashboard export logic for the desktop app."""

from pathlib import Path
import re

import pandas as pd


class DataProcessor:
    CURRENCY_RATIO = 25874
    MONEY_COLUMNS = ["Net Income", "Production Cost", "Straw Value"]

    ENGLISH_COLUMNS = [
        "id", "datetime", "seed", "Fertilizer Usage", "Pesticide Usage", "Water Usage",
        "Salinity Exposure", "Max Flood Continuous", "Flood Stress", "Drought Stress",
        "Salinity Stress", "Biodiversity", "Resilient Varieties", "Water Reliability",
        "Emission Intensity", "AWD Adoption", "Methane Emissions", "Labor Intensity",
        "Profit Margin", "Currency Ratio", "Net Income", "Production Cost", "Straw Value",
        "Avg Yield", "Scenario Group", "Season Type", "Climate Type", "Resource Scenario",
        "Scenario Name", "Scenario Code",
    ]
    VIETNAMESE_COLUMNS = [
        "id", "datetime", "Fertilizer Usage", "Pesticide Usage", "Water Usage",
        "Salinity Exposure", "Max Flood Continuous", "Flood Stress", "Drought Stress",
        "Salinity Stress", "Biodiversity", "Resilient Varieties", "Water Reliability",
        "Emission Intensity", "AWD Adoption", "Methane Emissions", "Labor Intensity",
        "Profit Margin", "Currency Ratio", "Net Income", "Production Cost", "Straw Value",
        "Avg Yield", "Scenario Group", "Season Type", "Climate Type", "Resource Scenario",
        "Scenario Name", "Scenario Code",
    ]
    # Kept as an alias for callers that used the original single-language API.
    OUTPUT_COLUMN_ORDER = ENGLISH_COLUMNS

    SCENARIO_GROUP_MAP = {
        "BAU": ("Business As Usual", "Thường lệ"),
        "OMRH": ("One Million Hectare Rice", "Đề án 1 triệu ha lúa"),
        "1M": ("One Million Hectare Rice", "Đề án 1 triệu ha lúa"),
    }
    CLIMATE_MAP = {
        "OPTIMISTIC": ("Mild Climate", "Khí hậu ôn hòa", "ôn hòa", "OH"),
        "PESSIMISTIC": ("Severe Climate", "Khí hậu khắc nghiệt", "khắc nghiệt", "KN"),
    }
    RESOURCE_MAP = {
        "RESOURCE-CRISIS": ("Resource Shortage", "Khan hiếm tài nguyên", "thiếu tài nguyên", "TH"),
        "STANDARD": ("Normal Economy", "Kinh tế bình thường", "kinh tế bình thường", "BT"),
        "NEUTRAL": ("Neutral", "Trung lập", "trung lập", "TT"),
    }
    RENAME_MAP = {"id_sim": "id", "date": "datetime"}
    SOURCE_COLUMNS = [
        "id", "datetime", "seed", "Fertilizer Usage", "Pesticide Usage", "Water Usage",
        "Salinity Exposure", "Max Flood Continuous", "Flood Stress", "Drought Stress",
        "Salinity Stress", "Biodiversity", "Resilient Varieties", "Water Reliability",
        "Emission Intensity", "AWD Adoption", "Methane Emissions", "Labor Intensity",
        "Profit Margin", "Net Income", "Production Cost", "Straw Value", "Avg Yield",
    ]

    def __init__(self):
        self.last_missing_columns = {}

    @classmethod
    def parse_filename_logic(cls, filename):
        """Extract Dashboard metadata and scenario code from a GAMA filename."""
        parts = Path(filename).stem.removeprefix("seasonal_data_").split("-")
        scenario_raw = parts[0].upper() if parts else ""

        season_index = next(
            (index for index, part in enumerate(parts[1:], start=1)
             if "season" in part.lower() or "awd" in part.lower()),
            None,
        )
        if season_index is None:
            season_raw = "2seasons"
            climate_parts = parts[1:2]
            resource_parts = parts[2:]
        else:
            season_raw = parts[season_index]
            climate_parts = parts[season_index + 1:season_index + 2]
            resource_parts = parts[season_index + 2:]

        season_match = re.search(r"(\d+)\s*seasons?", season_raw, flags=re.IGNORECASE)
        season_count = season_match.group(1) if season_match else "2"
        is_awd = "awd" in season_raw.lower()
        season_en = f"{season_count} Seasons"
        season_vi = f"{season_count} vụ"

        climate_raw = climate_parts[0].upper() if climate_parts else ""
        climate = cls.CLIMATE_MAP.get(climate_raw)
        resource_raw = "-".join(resource_parts).upper()
        resource = cls.RESOURCE_MAP.get(resource_raw)
        scenario_group = cls.SCENARIO_GROUP_MAP.get(scenario_raw)

        scenario_en, scenario_vi = scenario_group or (scenario_raw, scenario_raw)
        climate_en, climate_vi, climate_short_vi, climate_code = climate or ("", "", "", "")
        resource_en, resource_vi, resource_short_vi, resource_code = resource or ("", "", "", "")
        values = {
            "Scenario Group": scenario_en,
            "Season Type": season_en,
            "Climate Type": climate_en,
            "Resource Scenario": resource_en,
            "Scenario Name": " ".join(value for value in (scenario_en, season_en, climate_en, resource_en) if value),
        }
        values["Scenario Code"] = ""
        if scenario_group and climate_code and resource_code:
            scenario_code = "1M" if scenario_raw in {"OMRH", "1M"} else scenario_raw
            season_code = "BV" if is_awd else f"{season_count}V"
            values["Scenario Code"] = f"{scenario_code}-{season_code}-{climate_code}-{resource_code}"
        values["_Scenario Group VI"] = scenario_vi
        values["_Season Type VI"] = season_vi
        values["_Climate Type VI"] = climate_vi
        values["_Climate Short VI"] = climate_short_vi
        values["_Resource Scenario VI"] = resource_vi
        values["_Resource Short VI"] = resource_short_vi
        values["_Is AWD"] = is_awd
        return values

    @staticmethod
    def _awd_english(value):
        if pd.isna(value):
            return value
        if isinstance(value, str):
            normalized = value.strip().lower()
            if normalized in {"with awd", "có awd", "yes", "true", "1"}:
                return "With AWD"
            if normalized in {"without awd", "không có awd", "no", "false", "0"}:
                return "Without AWD"
        try:
            return "With AWD" if float(value) > 0 else "Without AWD"
        except (TypeError, ValueError):
            return value

    @classmethod
    def map_awd_column(cls, df, column_name="AWD Adoption"):
        if column_name not in df.columns:
            return df
        result = df.copy()
        result[column_name] = result[column_name].map(cls._awd_english)
        return result

    @classmethod
    def _normalize_columns(cls, df):
        result = df.rename(columns=cls.RENAME_MAP).copy()
        result.columns = [str(column).strip() for column in result.columns]
        canonical = {column.lower(): column for column in cls.ENGLISH_COLUMNS}
        result = result.rename(columns={column: canonical[column.lower()] for column in result.columns
                                       if column.lower() in canonical})
        return result

    def process_file(self, file_path):
        """Read one GAMA CSV, retain seed precision, and add Dashboard metadata."""
        df = pd.read_csv(file_path, dtype={"seed": "string"})
        df = self._normalize_columns(df)
        date_parts = ["year", "month", "day"]
        if all(column in df.columns for column in date_parts):
            df["datetime"] = pd.to_datetime(df[date_parts], errors="raise")
            df = df.drop(columns=date_parts)

        df = self.map_awd_column(df)
        metadata = self.parse_filename_logic(file_path)
        for column in ("Scenario Group", "Season Type", "Climate Type", "Resource Scenario", "Scenario Name", "Scenario Code"):
            df[column] = metadata[column]
        df["Currency Ratio"] = self.CURRENCY_RATIO
        return df

    def process_and_merge_bilingual(self, file_paths):
        """Return English and Vietnamese CSV frames matching the Dashboard templates."""
        if not file_paths:
            raise ValueError("Please select at least one CSV file.")

        self.last_missing_columns = {}
        frames = []
        frame_metadata = []
        for path in file_paths:
            frame = self.process_file(path)
            missing = [column for column in self.SOURCE_COLUMNS if column not in frame.columns]
            if missing:
                self.last_missing_columns[str(path)] = missing
            frames.append(frame)
            frame_metadata.append(self.parse_filename_logic(path))

        english = pd.concat(frames, ignore_index=True, sort=False)
        for column in self.ENGLISH_COLUMNS:
            if column not in english.columns:
                english[column] = pd.NA
        english = english[self.ENGLISH_COLUMNS]
        vietnamese = english[self.VIETNAMESE_COLUMNS].copy()

        offset = 0
        for frame, metadata in zip(frames, frame_metadata):
            # Use positional ranges because IDs and scenario codes can repeat across files.
            scenario_rows = vietnamese.index[offset:offset + len(frame)]
            offset += len(frame)
            vietnamese.loc[scenario_rows, "Scenario Group"] = metadata["_Scenario Group VI"]
            vietnamese.loc[scenario_rows, "Season Type"] = metadata["_Season Type VI"]
            vietnamese.loc[scenario_rows, "Climate Type"] = metadata["_Climate Type VI"]
            vietnamese.loc[scenario_rows, "Resource Scenario"] = metadata["_Resource Scenario VI"]
            vietnamese.loc[scenario_rows, "Scenario Name"] = ", ".join(
                value for value in (
                    metadata["_Scenario Group VI"],
                    metadata["_Season Type VI"],
                    metadata["_Climate Short VI"],
                    metadata["_Resource Short VI"],
                ) if value
            )
            vietnamese.loc[scenario_rows, "AWD Adoption"] = vietnamese.loc[scenario_rows, "AWD Adoption"].map(
                lambda value: "Có AWD" if value == "With AWD" else "Không có AWD" if value == "Without AWD" else value
            )

        for column in self.MONEY_COLUMNS:
            vietnamese[column] = pd.to_numeric(vietnamese[column], errors="coerce") * self.CURRENCY_RATIO
        return {"English": english, "Vietnamese": vietnamese}

    def process_and_merge(self, file_paths):
        """Compatibility API returning the English Dashboard output."""
        return self.process_and_merge_bilingual(file_paths)["English"]
