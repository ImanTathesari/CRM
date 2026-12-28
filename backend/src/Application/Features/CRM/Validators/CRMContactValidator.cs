using CRM.Application.Features.CRM.Dtos;
using FluentValidation;

namespace CRM.Application.Features.CRM.Validators;

public class CreateCRMContactValidator : AbstractValidator<CreateCRMContactRequest>
{
    public CreateCRMContactValidator()
    {
        RuleFor(x => x.CRMLeadId).NotEqual(Guid.Empty);
        RuleFor(x => x.OrganizationAgentId).NotEqual(Guid.Empty);
        RuleFor(x => x.ContactAt).NotEmpty();
        RuleFor(x => x.FollowUpResultId).NotEqual(Guid.Empty);
        RuleFor(x => x.Notes).MaximumLength(2000);
    }
}

public class UpdateCRMContactValidator : AbstractValidator<UpdateCRMContactRequest>
{
    public UpdateCRMContactValidator()
    {
        RuleFor(x => x.Id).NotEqual(Guid.Empty);
        RuleFor(x => x.CRMLeadId).NotEqual(Guid.Empty);
        RuleFor(x => x.OrganizationAgentId).NotEqual(Guid.Empty);
        RuleFor(x => x.ContactAt).NotEmpty();
        RuleFor(x => x.FollowUpResultId).NotEqual(Guid.Empty);
        RuleFor(x => x.Notes).MaximumLength(2000);
    }
}
