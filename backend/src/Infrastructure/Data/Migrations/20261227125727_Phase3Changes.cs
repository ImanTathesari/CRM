using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CRM.Data.Migrations
{
    /// <inheritdoc />
    public partial class Phase3Changes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Email",
                table: "CRMContacts");

            migrationBuilder.DropColumn(
                name: "Mobile",
                table: "CRMContacts");

            migrationBuilder.RenameColumn(
                name: "RoleTitle",
                table: "CRMContacts",
                newName: "Notes");

            migrationBuilder.RenameColumn(
                name: "FullName",
                table: "CRMContacts",
                newName: "UserId");

            migrationBuilder.AddColumn<DateTime>(
                name: "FirstContactAt",
                table: "CRMLeads",
                type: "TEXT",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "AssignedUserId",
                table: "CRMFollowUps",
                type: "TEXT",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "ContactAt",
                table: "CRMContacts",
                type: "TEXT",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<Guid>(
                name: "FollowUpResultId",
                table: "CRMContacts",
                type: "TEXT",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.AddColumn<Guid>(
                name: "OrganizationAgentId",
                table: "CRMContacts",
                type: "TEXT",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.CreateIndex(
                name: "IX_CRMFollowUps_AssignedUserId",
                table: "CRMFollowUps",
                column: "AssignedUserId");

            migrationBuilder.CreateIndex(
                name: "IX_CRMFollowUps_Status",
                table: "CRMFollowUps",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_CRMContacts_ContactAt",
                table: "CRMContacts",
                column: "ContactAt");

            migrationBuilder.CreateIndex(
                name: "IX_CRMContacts_FollowUpResultId",
                table: "CRMContacts",
                column: "FollowUpResultId");

            migrationBuilder.CreateIndex(
                name: "IX_CRMContacts_OrganizationAgentId",
                table: "CRMContacts",
                column: "OrganizationAgentId");

            migrationBuilder.CreateIndex(
                name: "IX_CRMContacts_UserId",
                table: "CRMContacts",
                column: "UserId");

            migrationBuilder.AddForeignKey(
                name: "FK_CRMContacts_FollowUpResults_FollowUpResultId",
                table: "CRMContacts",
                column: "FollowUpResultId",
                principalTable: "FollowUpResults",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_CRMContacts_OrganizationAgents_OrganizationAgentId",
                table: "CRMContacts",
                column: "OrganizationAgentId",
                principalTable: "OrganizationAgents",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_CRMContacts_Users_UserId",
                table: "CRMContacts",
                column: "UserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_CRMFollowUps_Users_AssignedUserId",
                table: "CRMFollowUps",
                column: "AssignedUserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CRMContacts_FollowUpResults_FollowUpResultId",
                table: "CRMContacts");

            migrationBuilder.DropForeignKey(
                name: "FK_CRMContacts_OrganizationAgents_OrganizationAgentId",
                table: "CRMContacts");

            migrationBuilder.DropForeignKey(
                name: "FK_CRMContacts_Users_UserId",
                table: "CRMContacts");

            migrationBuilder.DropForeignKey(
                name: "FK_CRMFollowUps_Users_AssignedUserId",
                table: "CRMFollowUps");

            migrationBuilder.DropIndex(
                name: "IX_CRMFollowUps_AssignedUserId",
                table: "CRMFollowUps");

            migrationBuilder.DropIndex(
                name: "IX_CRMFollowUps_Status",
                table: "CRMFollowUps");

            migrationBuilder.DropIndex(
                name: "IX_CRMContacts_ContactAt",
                table: "CRMContacts");

            migrationBuilder.DropIndex(
                name: "IX_CRMContacts_FollowUpResultId",
                table: "CRMContacts");

            migrationBuilder.DropIndex(
                name: "IX_CRMContacts_OrganizationAgentId",
                table: "CRMContacts");

            migrationBuilder.DropIndex(
                name: "IX_CRMContacts_UserId",
                table: "CRMContacts");

            migrationBuilder.DropColumn(
                name: "FirstContactAt",
                table: "CRMLeads");

            migrationBuilder.DropColumn(
                name: "AssignedUserId",
                table: "CRMFollowUps");

            migrationBuilder.DropColumn(
                name: "ContactAt",
                table: "CRMContacts");

            migrationBuilder.DropColumn(
                name: "FollowUpResultId",
                table: "CRMContacts");

            migrationBuilder.DropColumn(
                name: "OrganizationAgentId",
                table: "CRMContacts");

            migrationBuilder.RenameColumn(
                name: "UserId",
                table: "CRMContacts",
                newName: "FullName");

            migrationBuilder.RenameColumn(
                name: "Notes",
                table: "CRMContacts",
                newName: "RoleTitle");

            migrationBuilder.AddColumn<string>(
                name: "Email",
                table: "CRMContacts",
                type: "TEXT",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Mobile",
                table: "CRMContacts",
                type: "TEXT",
                nullable: true);
        }
    }
}
