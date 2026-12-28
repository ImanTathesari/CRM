using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CRM.Data.Migrations
{
    /// <inheritdoc />
    public partial class Phase4Changes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_CRMDemoMeetings_PresenterUserId",
                table: "CRMDemoMeetings");

            migrationBuilder.AddColumn<Guid>(
                name: "LossReasonId",
                table: "CRMStatusHistories",
                type: "TEXT",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "TransferOpenFollowUps",
                table: "CRMLeadAssignments",
                type: "INTEGER",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<Guid>(
                name: "OrganizationAgentId",
                table: "CRMDemoMeetings",
                type: "TEXT",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_CRMStatusHistories_LossReasonId",
                table: "CRMStatusHistories",
                column: "LossReasonId");

            migrationBuilder.CreateIndex(
                name: "IX_CRMDemoMeetings_MeetingAt",
                table: "CRMDemoMeetings",
                column: "MeetingAt");

            migrationBuilder.CreateIndex(
                name: "IX_CRMDemoMeetings_OrganizationAgentId",
                table: "CRMDemoMeetings",
                column: "OrganizationAgentId");

            migrationBuilder.CreateIndex(
                name: "IX_CRMDemoMeetings_PresenterUserId_MeetingAt",
                table: "CRMDemoMeetings",
                columns: new[] { "PresenterUserId", "MeetingAt" });

            migrationBuilder.AddForeignKey(
                name: "FK_CRMDemoMeetings_OrganizationAgents_OrganizationAgentId",
                table: "CRMDemoMeetings",
                column: "OrganizationAgentId",
                principalTable: "OrganizationAgents",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_CRMStatusHistories_LossReasons_LossReasonId",
                table: "CRMStatusHistories",
                column: "LossReasonId",
                principalTable: "LossReasons",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CRMDemoMeetings_OrganizationAgents_OrganizationAgentId",
                table: "CRMDemoMeetings");

            migrationBuilder.DropForeignKey(
                name: "FK_CRMStatusHistories_LossReasons_LossReasonId",
                table: "CRMStatusHistories");

            migrationBuilder.DropIndex(
                name: "IX_CRMStatusHistories_LossReasonId",
                table: "CRMStatusHistories");

            migrationBuilder.DropIndex(
                name: "IX_CRMDemoMeetings_MeetingAt",
                table: "CRMDemoMeetings");

            migrationBuilder.DropIndex(
                name: "IX_CRMDemoMeetings_OrganizationAgentId",
                table: "CRMDemoMeetings");

            migrationBuilder.DropIndex(
                name: "IX_CRMDemoMeetings_PresenterUserId_MeetingAt",
                table: "CRMDemoMeetings");

            migrationBuilder.DropColumn(
                name: "LossReasonId",
                table: "CRMStatusHistories");

            migrationBuilder.DropColumn(
                name: "TransferOpenFollowUps",
                table: "CRMLeadAssignments");

            migrationBuilder.DropColumn(
                name: "OrganizationAgentId",
                table: "CRMDemoMeetings");

            migrationBuilder.CreateIndex(
                name: "IX_CRMDemoMeetings_PresenterUserId",
                table: "CRMDemoMeetings",
                column: "PresenterUserId");
        }
    }
}
