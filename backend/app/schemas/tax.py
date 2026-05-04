from typing import Literal

from pydantic import BaseModel, Field

MaritalStatus = Literal["single", "married_joint", "married_separate", "divorced", "widowed"]
Language = Literal["en", "el"]


class TaxAdviceRequest(BaseModel):
    """Core E1 tax fields for Greek tax year."""

    marital_status: MaritalStatus
    dependent_children: str = Field(default="0")
    salary_income_eur: str = Field(default="", description="Salary income € (code 301)")
    pension_income_eur: str = Field(default="", description="Pension income € (code 303)")
    tax_withheld_employment_eur: str = Field(
        default="", description="Tax withheld at source € (code 313/315)"
    )
    freelance_net_profit_eur: str = Field(
        default="", description="Freelance net profit € (code 401)"
    )
    rental_income_gross_eur: str = Field(default="", description="Gross rental income € (code 103)")
    car_engine_cc: str = Field(default="0", description="Car engine capacity in cc (0 = no car)")
    car_first_registration_year: str = Field(default="", description="Car first registration year")
    electronic_payments_total_eur: str = Field(
        default="", description="Total electronic payments € (code 049)"
    )
    notes: str = Field(default="", max_length=1000)
    language: Language = "en"
