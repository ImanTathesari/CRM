using CRM.Application.Features.CRM.Dtos;
using FluentValidation;

namespace CRM.Application.Features.CRM.Validators;

public class CreateCRMLeadAssignmentValidator : AbstractValidator<CreateCRMLeadAssignmentRequest>
{
    public CreateCRMLeadAssignmentValidator()
    {
        RuleFor(x => x.CRMLeadId).NotEqual(Guid.Empty);
        RuleFor(x => x.FromUserId).NotEqual(x => x.ToUserId)
            .WithMessage("From and To users must be different.");
    }
}

public class UpdateCRMLeadAssignmentValidator : AbstractValidator<UpdateCRMLeadAssignmentRequest>
{
    public UpdateCRMLeadAssignmentValidator()
    {
        RuleFor(x => x.Id).NotEqual(Guid.Empty);
        RuleFor(x => x.CRMLeadId).NotEqual(Guid.Empty);
        RuleFor(x => x.FromUserId).NotEqual(x => x.ToUserId)
            .WithMessage("From and To users must be different.");
    }
}
