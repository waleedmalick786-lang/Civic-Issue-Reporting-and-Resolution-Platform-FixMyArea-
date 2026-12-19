using Microsoft.AspNetCore.Mvc;

namespace FixMyArea.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[ApiExplorerSettings(IgnoreApi = true)]
public class TestController : ControllerBase
{
    private readonly IHostEnvironment _environment;

    public TestController(IHostEnvironment environment)
    {
        _environment = environment;
    }

    [HttpGet]
    public IActionResult Get()
    {
        if (!_environment.IsDevelopment())
        {
            return NotFound();
        }

        return Ok(new
        {
            message = "FixMyArea Controller Routing & Swagger is Operational!",
            status = "Active",
            version = "1.0",
            serverTime = DateTime.UtcNow
        });
    }
}
