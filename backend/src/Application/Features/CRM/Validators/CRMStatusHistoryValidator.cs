using CRM.Application.Features.CRM.Dtos;
using FluentValidation;

namespace CRM.Application.Features.CRM.Validators;

public class CreateCRMStatusHistoryValidator : AbstractValidator<CreateCRMStatusHistoryRequest>
{
    public CreateCRMStatusHistoryValidator()
    {
        RuleFor(x => x.CRMLeadId).NotEqual(Guid.Empty);
        RuleFor(x => x.FromStatusId).NotEqual(Guid.Empty);
        RuleFor(x => x.ToStatusId).NotEqual(Guid.Empty);
    }
}
