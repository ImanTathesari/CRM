using CRM.Application.Features.Organizations.Dtos;
using FluentValidation;

namespace CRM.Application.Features.Organizations.Validators;

public class CreateOrganizationAgentValidator : AbstractValidator<CreateOrganizationAgentRequest>
{
    public CreateOrganizationAgentValidator()
    {
        RuleFor(x => x.OrganizationId).NotEqual(Guid.Empty);
        RuleFor(x => x.FullName).NotEmpty().MaximumLength(200);
        RuleFor(x => x.RoleTitle).MaximumLength(100);
        RuleFor(x => x.Mobile).MaximumLength(50);
        RuleFor(x => x.Email).EmailAddress().MaximumLength(200);
    }
}

public class UpdateOrganizationAgentValidator : AbstractValidator<UpdateOrganizationAgentRequest>
{
    public UpdateOrganizationAgentValidator()
    {
        RuleFor(x => x.Id).NotEqual(Guid.Empty);
        RuleFor(x => x.OrganizationId).NotEqual(Guid.Empty);
        RuleFor(x => x.FullName).NotEmpty().MaximumLength(200);
        RuleFor(x => x.RoleTitle).MaximumLength(100);
        RuleFor(x => x.Mobile).MaximumLength(50);
        RuleFor(x => x.Email).EmailAddress().MaximumLength(200);
    }
}
