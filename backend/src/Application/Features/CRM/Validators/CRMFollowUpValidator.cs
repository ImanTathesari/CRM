using CRM.Application.Features.CRM.Dtos;
using FluentValidation;

namespace CRM.Application.Features.CRM.Validators;

public class CreateCRMFollowUpValidator : AbstractValidator<CreateCRMFollowUpRequest>
{
    public CreateCRMFollowUpValidator()
    {
        RuleFor(x => x.CRMLeadId).NotEqual(Guid.Empty);
        RuleFor(x => x.SequenceNumber).GreaterThan(0);
        RuleFor(x => x.ScheduledAt).NotEmpty();
        RuleFor(x => x.FollowUpResultId).NotEqual(Guid.Empty);
    }
}

public class UpdateCRMFollowUpValidator : AbstractValidator<UpdateCRMFollowUpRequest>
{
    public UpdateCRMFollowUpValidator()
    {
        RuleFor(x => x.Id).NotEqual(Guid.Empty);
        RuleFor(x => x.CRMLeadId).NotEqual(Guid.Empty);
        RuleFor(x => x.SequenceNumber).GreaterThan(0);
        RuleFor(x => x.ScheduledAt).NotEmpty();
        RuleFor(x => x.FollowUpResultId).NotEqual(Guid.Empty);
    }
}
