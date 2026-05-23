using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace UGD.Inventory.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class CensusEmployees : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "CensusEmployees",
                columns: table => new
                {
                    CensusId = table.Column<int>(type: "int", nullable: false),
                    EmployeeId = table.Column<int>(type: "int", nullable: false),
                    Role = table.Column<string>(type: "nvarchar(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CensusEmployees", x => new { x.CensusId, x.EmployeeId });
                    table.ForeignKey(
                        name: "FK_CensusEmployees_Censuses_CensusId",
                        column: x => x.CensusId,
                        principalTable: "Censuses",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_CensusEmployees_Employees_EmployeeId",
                        column: x => x.EmployeeId,
                        principalTable: "Employees",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_CensusEmployees_EmployeeId",
                table: "CensusEmployees",
                column: "EmployeeId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "CensusEmployees");
        }
    }
}
