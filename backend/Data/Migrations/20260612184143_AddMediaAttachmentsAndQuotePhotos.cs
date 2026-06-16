using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Mercoto.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddMediaAttachmentsAndQuotePhotos : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "PhotoUrlsJson",
                table: "Quotes",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateTable(
                name: "MediaAttachments",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: true),
                    BusinessId = table.Column<Guid>(type: "uuid", nullable: true),
                    EntityType = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    EntityId = table.Column<Guid>(type: "uuid", nullable: false),
                    FieldKey = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                    PublicUrl = table.Column<string>(type: "character varying(2048)", maxLength: 2048, nullable: false),
                    StoragePath = table.Column<string>(type: "character varying(512)", maxLength: 512, nullable: false),
                    Bucket = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    CreatedAtUtc = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_MediaAttachments", x => x.Id);
                    table.ForeignKey(
                        name: "FK_MediaAttachments_Businesses_BusinessId",
                        column: x => x.BusinessId,
                        principalTable: "Businesses",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_MediaAttachments_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_MediaAttachments_BusinessId",
                table: "MediaAttachments",
                column: "BusinessId");

            migrationBuilder.CreateIndex(
                name: "IX_MediaAttachments_EntityType_EntityId_FieldKey",
                table: "MediaAttachments",
                columns: new[] { "EntityType", "EntityId", "FieldKey" });

            migrationBuilder.CreateIndex(
                name: "IX_MediaAttachments_PublicUrl",
                table: "MediaAttachments",
                column: "PublicUrl");

            migrationBuilder.CreateIndex(
                name: "IX_MediaAttachments_UserId",
                table: "MediaAttachments",
                column: "UserId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "MediaAttachments");

            migrationBuilder.DropColumn(
                name: "PhotoUrlsJson",
                table: "Quotes");
        }
    }
}
