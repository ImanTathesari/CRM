using CRM.Application.Features.BaseData.Dtos;
using FluentValidation;

namespace CRM.Application.Features.BaseData.Validators;

public class CreateLossReasonValidator : AbstractValidator<CreateLossReasonRequest>
{
    public CreateLossReasonValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Description).MaximumLength(500);
    }
}

public class UpdateLossReasonValidator : AbstractValidator<UpdateLossReasonRequest>
{
    public UpdateLossReasonValidator()
    {
        RuleFor(x => x.Id).NotEqual(Guid.Empty);
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Description).MaximumLength(500);
    }
}
