"""走失宠物搜索半径估算 —— 《人机协同编程》第 1 周终端微实验脚本。

给定宠物类型与走失时长，输出推荐搜索半径，并按各自下次疫苗到期日排序提醒。

本脚本刻意依赖两个第三方库（rich、python-dateutil），
用于在干净虚拟环境中真实复现「未安装依赖 → ModuleNotFoundError → 声明依赖 → 安装 → 运行成功」的完整闭环。
"""

from __future__ import annotations

import math
import sys
from dataclasses import dataclass
from datetime import date

from dateutil.relativedelta import relativedelta
from rich.console import Console
from rich.table import Table


@dataclass(frozen=True)
class Species:
    name: str
    base_radius_km: float
    rabies_due_months: int
    note: str


SPECIES: dict[str, Species] = {
    "dog": Species("狗", 2.0, 12, "受声音和气味牵引，活动范围最大"),
    "cat": Species("猫", 0.3, 12, "受惊后多就近躲藏，半径小但要逐户查"),
    "rabbit": Species("兔", 0.1, 6, "极易钻入缝隙，需优先排查灌木与车底"),
}

# 走失时长每增加 1 小时，推荐搜索半径按此倍数放大
RADIUS_GROWTH_PER_HOUR = 1.35


def recommend_radius(species: Species, hours_lost: float) -> float:
    if hours_lost <= 0:
        return species.base_radius_km
    return round(species.base_radius_km * (RADIUS_GROWTH_PER_HOUR**hours_lost), 2)


def next_vaccination_due(today: date, months: int) -> date:
    return today + relativedelta(months=months)


def main(argv: list[str]) -> int:
    species_key = argv[1].lower() if len(argv) > 1 else "dog"
    species = SPECIES.get(species_key)
    if species is None:
        print(f"未知宠物类型：{species_key}；可选：{', '.join(SPECIES)}")
        return 2

    hours_arg = argv[2] if len(argv) > 2 else "1"
    try:
        hours_lost = float(hours_arg)
    except ValueError:
        print(f"走失时长必须是数字，收到：{hours_arg!r}")
        return 2
    # float() 会把 nan/inf/-inf 一并解析成浮点数，必须用 isfinite 单独拦下，
    # 否则它们会一路流到半径公式，产出 nan / inf 的推荐半径。
    if not math.isfinite(hours_lost):
        print(f"走失时长必须是有限数字，不接受 NaN 或无穷，收到：{hours_arg!r}")
        return 2
    if hours_lost < 0:
        print(f"走失时长不能是负数，收到：{hours_arg!r}")
        return 2

    today = date(2026, 12, 15)
    try:
        radius = recommend_radius(species, hours_lost)
    except OverflowError:
        # 不设人为上限，交给浮点边界本身判定：溢出即拒绝。
        print(f"走失时长 {hours_arg!r} 过大，半径计算溢出，请输入更小的走失时长")
        return 2
    due = next_vaccination_due(today, species.rabies_due_months)

    console = Console()
    table = Table(title=f"走失搜索建议（基准日 {today.isoformat()}）")
    table.add_column("宠物")
    table.add_column("走失时长(h)", justify="right")
    table.add_column("推荐半径(km)", justify="right")
    table.add_column("下次疫苗提醒")
    table.add_column("说明")

    table.add_row(
        species.name,
        f"{hours_lost:g}",
        f"{radius:g}",
        due.isoformat(),
        species.note,
    )
    console.print(table)
    print(f"半径放大系数={RADIUS_GROWTH_PER_HOUR}  基准半径={species.base_radius_km}km")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
