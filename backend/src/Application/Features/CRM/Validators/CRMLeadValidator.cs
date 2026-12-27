using CRM.Application.Features.CRM.Dtos;
using FluentValidation;

namespace CRM.Application.Features.CRM.Validators;

public class CreateCRMLeadValidator : AbstractValidator<CreateCRMLeadRequest>
{
    public CreateCRMLeadValidator()
    {
        RuleFor(x => x.Code).MaximumLength(50).When(x => !string.IsNullOrEmpty(x.Code));
        RuleFor(x => x.OrganizationId).NotEqual(Guid.Empty).WithMessage("انتخاب سازمان الزامی است.");
        RuleFor(x => x.LeadSourceId).NotEqual(Guid.Empty).WithMessage("انتخاب منبع سرنخ الزامی است.");
        RuleFor(x => x.Temperature).IsInEnum().WithMessage("دمای سرنخ نامعتبر است.");
        RuleFor(x => x.ExpertCount).GreaterThanOrEqualTo(0).WithMessage("تعداد کارشناسان نمی‌تواند منفی باشد.");
        RuleFor(x => x.DataVolume).MaximumLength(100);
        RuleFor(x => x.StatusDescription).MaximumLength(1000);
    }
}

public class UpdateCRMLeadValidator : AbstractValidator<UpdateCRMLeadRequest>
{
    public UpdateCRMLeadValidator()
    {
        RuleFor(x => x.Code).MaximumLength(50).When(x => !string.IsNullOrEmpty(x.Code));
        RuleFor(x => x.OrganizationId).NotEqual(Guid.Empty).WithMessage("انتخاب سازمان الزامی است.");
        RuleFor(x => x.LeadSourceId).NotEqual(Guid.Empty).WithMessage("انتخاب منبع سرنخ الزامی است.");
        RuleFor(x => x.StatusId).NotEqual(Guid.Empty).WithMessage("انتخاب وضعیت الزامی است.");
        RuleFor(x => x.Temperature).IsInEnum().WithMessage("دمای سرنخ نامعتبر است.");
        RuleFor(x => x.ExpertCount).GreaterThanOrEqualTo(0).WithMessage("تعداد کارشناسان نمی‌تواند منفی باشد.");
        RuleFor(x => x.DataVolume).MaximumLength(100);
        RuleFor(x => x.StatusDescription).MaximumLength(1000);
    }
}

public class ChangeLeadStatusValidator : AbstractValidator<ChangeLeadStatusRequest>
{
    public ChangeLeadStatusValidator()
    {
        RuleFor(x => x.StatusId).NotEqual(Guid.Empty).WithMessage("انتخاب وضعیت الزامی است.");
        RuleFor(x => x.StatusDescription).MaximumLength(1000);
    }
}
