using CRM.Application.Features.CRM.Dtos;
using FluentValidation;

namespace CRM.Application.Features.CRM.Validators;

public class CreateCRMContactValidator : AbstractValidator<CreateCRMContactRequest>
{
    public CreateCRMContactValidator()
    {
        RuleFor(x => x.CRMLeadId).NotEqual(Guid.Empty);
        RuleFor(x => x.FullName).NotEmpty().MaximumLength(200);
        RuleFor(x => x.RoleTitle).MaximumLength(100);
        RuleFor(x => x.Mobile).MaximumLength(50);
        RuleFor(x => x.Email).EmailAddress().MaximumLength(200);
    }
}

public class UpdateCRMContactValidator : AbstractValidator<UpdateCRMContactRequest>
{
    public UpdateCRMContactValidator()
    {
        RuleFor(x => x.Id).NotEqual(Guid.Empty);
        RuleFor(x => x.CRMLeadId).NotEqual(Guid.Empty);
        RuleFor(x => x.FullName).NotEmpty().MaximumLength(200);
        RuleFor(x => x.RoleTitle).MaximumLength(100);
        RuleFor(x => x.Mobile).MaximumLength(50);
        RuleFor(x => x.Email).EmailAddress().MaximumLength(200);
    }
}
