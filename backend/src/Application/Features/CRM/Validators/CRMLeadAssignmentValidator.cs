using CRM.Application.Features.CRM.Dtos;
using FluentValidation;

namespace CRM.Application.Features.CRM.Validators;

public class CreateCRMLeadAssignmentValidator : AbstractValidator<CreateCRMLeadAssignmentRequest>
{
    public CreateCRMLeadAssignmentValidator()
    {
        RuleFor(x => x.CRMLeadId).NotEqual(Guid.Empty).WithMessage("انتخاب مشتری الزامی است.");
        RuleFor(x => x.ToUserId).NotEqual(Guid.Empty).WithMessage("انتخاب کارشناس جدید الزامی است.");
        RuleFor(x => x.FromUserId)
            .NotEqual(x => x.ToUserId)
            .When(x => x.FromUserId != Guid.Empty)
            .WithMessage("ارجاع به همان کارشناس فعلی مجاز نیست.");
        RuleFor(x => x.Reason).MaximumLength(1000);
    }
}

public class UpdateCRMLeadAssignmentValidator : AbstractValidator<UpdateCRMLeadAssignmentRequest>
{
    public UpdateCRMLeadAssignmentValidator()
    {
        RuleFor(x => x.Id).NotEqual(Guid.Empty);
        RuleFor(x => x.CRMLeadId).NotEqual(Guid.Empty);
        RuleFor(x => x.ToUserId).NotEqual(Guid.Empty);
        RuleFor(x => x.FromUserId)
            .NotEqual(x => x.ToUserId)
            .When(x => x.FromUserId != Guid.Empty)
            .WithMessage("ارجاع به همان کارشناس فعلی مجاز نیست.");
        RuleFor(x => x.Reason).MaximumLength(1000);
    }
}
