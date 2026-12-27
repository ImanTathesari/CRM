using CRM.Application.Features.CRM.Dtos;
using FluentValidation;

namespace CRM.Application.Features.CRM.Validators;

public class CreateCRMDemoMeetingValidator : AbstractValidator<CreateCRMDemoMeetingRequest>
{
    public CreateCRMDemoMeetingValidator()
    {
        RuleFor(x => x.CRMLeadId).NotEqual(Guid.Empty);
        RuleFor(x => x.MeetingAt).NotEmpty();
    }
}

public class UpdateCRMDemoMeetingValidator : AbstractValidator<UpdateCRMDemoMeetingRequest>
{
    public UpdateCRMDemoMeetingValidator()
    {
        RuleFor(x => x.Id).NotEqual(Guid.Empty);
        RuleFor(x => x.CRMLeadId).NotEqual(Guid.Empty);
        RuleFor(x => x.MeetingAt).NotEmpty();
    }
}
