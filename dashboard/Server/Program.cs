using Microsoft.Data.Sqlite;
using System.Text.Json;
using Microsoft.Extensions.FileProviders;
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
var root = Path.GetFullPath("../../conversation", builder.Environment.ContentRootPath);
using var db = new SqliteConnection("Data Source=:memory:");
db.Open();
using var seed = db.CreateCommand();
seed.CommandText = "CREATE TABLE tickets AS SELECT key AS id,value AS body FROM json_each($data)";
seed.Parameters.AddWithValue("$data",File.ReadAllText(Path.Combine(root,"data.json")));
seed.ExecuteNonQuery();
app.UseStaticFiles(new StaticFileOptions { FileProvider = new PhysicalFileProvider(root), RequestPath="/conversation" });
app.MapGet("/",()=>Results.Redirect("/conversation/index.html"));
app.MapGet("/api/conversations", () => {
    var result = new List<JsonElement>();
    lock(db){
        using var query = db.CreateCommand();
        query.CommandText = "SELECT body FROM tickets ORDER BY id";
        using var reader = query.ExecuteReader();
        while(reader.Read()) result.Add(JsonSerializer.Deserialize<JsonElement>(reader.GetString(0)));
    }
    return result;
});
app.Run();
