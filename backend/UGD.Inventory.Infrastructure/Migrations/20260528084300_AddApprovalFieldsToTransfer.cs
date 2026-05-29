using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace UGD.Inventory.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddApprovalFieldsToTransfer : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "RespondedAt",
                table: "AssetTransfers",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ResponseComment",
                table: "AssetTransfers",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "Status",
                table: "AssetTransfers",
                type: "int",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "RespondedAt",
                table: "AssetTransfers");

            migrationBuilder.DropColumn(
                name: "ResponseComment",
                table: "AssetTransfers");

            migrationBuilder.DropColumn(
                name: "Status",
                table: "AssetTransfers");
        }
    }
}
