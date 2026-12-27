using CRM.Application.Features.BaseData.Dtos;
using FluentValidation;

namespace CRM.Application.Features.BaseData.Validators;

public class CreateLeadSourceValidator : AbstractValidator<CreateLeadSourceRequest>
{
    public CreateLeadSourceValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Description).MaximumLength(500);
    }
}

public class UpdateLeadSourceValidator : AbstractValidator<UpdateLeadSourceRequest>
{
    public UpdateLeadSourceValidator()
    {
        RuleFor(x => x.Id).NotEqual(Guid.Empty);
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Description).MaximumLength(500);
    }
}
