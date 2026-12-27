using CRM.Application.Features.BaseData.Dtos;
using FluentValidation;

namespace CRM.Application.Features.BaseData.Validators;

public class CreateCurrentSoftwareValidator : AbstractValidator<CreateCurrentSoftwareRequest>
{
    public CreateCurrentSoftwareValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Description).MaximumLength(500);
    }
}

public class UpdateCurrentSoftwareValidator : AbstractValidator<UpdateCurrentSoftwareRequest>
{
    public UpdateCurrentSoftwareValidator()
    {
        RuleFor(x => x.Id).NotEqual(Guid.Empty);
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Description).MaximumLength(500);
    }
}
