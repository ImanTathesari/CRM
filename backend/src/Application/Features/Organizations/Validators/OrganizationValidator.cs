using CRM.Application.Features.Organizations.Dtos;
using FluentValidation;

namespace CRM.Application.Features.Organizations.Validators;

public class CreateOrganizationValidator : AbstractValidator<CreateOrganizationRequest>
{
    public CreateOrganizationValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.OrganizationTypeId).NotEqual(Guid.Empty);
        RuleFor(x => x.ProvinceId).NotEqual(Guid.Empty);
        RuleFor(x => x.Website).MaximumLength(200);
        RuleFor(x => x.Address).MaximumLength(500);
        RuleFor(x => x.Phone).MaximumLength(50);
    }
}

public class UpdateOrganizationValidator : AbstractValidator<UpdateOrganizationRequest>
{
    public UpdateOrganizationValidator()
    {
        RuleFor(x => x.Id).NotEqual(Guid.Empty);
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.OrganizationTypeId).NotEqual(Guid.Empty);
        RuleFor(x => x.ProvinceId).NotEqual(Guid.Empty);
        RuleFor(x => x.Website).MaximumLength(200);
        RuleFor(x => x.Address).MaximumLength(500);
        RuleFor(x => x.Phone).MaximumLength(50);
    }
}
