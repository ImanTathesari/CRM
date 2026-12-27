using CRM.Application.Features.BaseData.Dtos;
using FluentValidation;

namespace CRM.Application.Features.BaseData.Validators;

public class CreateCRMStatusValidator : AbstractValidator<CreateCRMStatusRequest>
{
    public CreateCRMStatusValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Color).NotEmpty().MaximumLength(20);
        RuleFor(x => x.SortOrder).GreaterThanOrEqualTo(0);
    }
}

public class UpdateCRMStatusValidator : AbstractValidator<UpdateCRMStatusRequest>
{
    public UpdateCRMStatusValidator()
    {
        RuleFor(x => x.Id).NotEqual(Guid.Empty);
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Color).NotEmpty().MaximumLength(20);
        RuleFor(x => x.SortOrder).GreaterThanOrEqualTo(0);
    }
}
