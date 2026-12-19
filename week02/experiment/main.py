"""第二周终端微实验：宠物年龄分类.

只使用 Python 标准库，无需安装任何第三方依赖。

运行方式：
    python main.py <宠物名称> <年龄>
例如：
    python main.py 小猫 3

退出码约定：
    0  正常输出分类结果
    2  命令行参数不合法（参数缺失、年龄不是数字、年龄为负数等）
"""

from __future__ import annotations

import math
import sys

# 年龄阈值（单位：岁）。成年与老年的下限，幼年即“低于成年下限”。
ADULT_MIN_AGE_YEARS = 1.0
SENIOR_MIN_AGE_YEARS = 7.0

# 三个生命周期阶段的名称。
STAGE_JUVENILE = "幼年"
STAGE_ADULT = "成年"
STAGE_SENIOR = "老年"

USAGE = "用法：python main.py <宠物名称> <年龄>（年龄单位：岁，允许小数，例如：python main.py 小猫 3）"


def classify_age(age_years: float) -> str:
    """把年龄换算成生命周期阶段。

    区间划分（左闭右开，边界值归入较大的阶段）：
        age_years <  1  -> 幼年
        1 <= age_years <  7 -> 成年
        7 <= age_years     -> 老年
    """
    if age_years < ADULT_MIN_AGE_YEARS:
        return STAGE_JUVENILE
    if age_years < SENIOR_MIN_AGE_YEARS:
        return STAGE_ADULT
    return STAGE_SENIOR


def main(argv: list[str]) -> int:
    """解析命令行参数，校验后打印宠物名称、年龄与分类。"""
    if len(argv) < 3:
        print(f"参数不足：需要宠物名称和年龄两个参数，实际收到 {len(argv) - 1} 个")
        print(USAGE)
        return 2

    name = argv[1].strip()
    if not name:
        print("宠物名称不能为空")
        print(USAGE)
        return 2

    age_arg = argv[2]
    try:
        age = float(age_arg)
    except ValueError:
        print(f"年龄必须是数字，收到：{age_arg!r}")
        return 2

    # float() 会把 nan / inf / -inf 一并解析成浮点数，必须用 isfinite 单独拦下：
    # NaN 参与任何大小比较结果都是 False，会一路落到默认分支被误判成“老年”。
    if not math.isfinite(age):
        print(f"年龄必须是有限数字，不接受 NaN 或无穷，收到：{age_arg!r}")
        return 2

    if age < 0:
        print(f"年龄不能是负数，收到：{age_arg!r}")
        return 2

    # 3.0 这类整数值年龄按 3 显示，避免出现多余的 .0
    display_age = int(age) if age.is_integer() else age
    print(f"宠物名称：{name}")
    print(f"年龄：{display_age}")
    print(f"分类：{classify_age(age)}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
