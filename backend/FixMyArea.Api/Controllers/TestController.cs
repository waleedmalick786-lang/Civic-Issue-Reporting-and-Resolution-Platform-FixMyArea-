using Microsoft.AspNetCore.Mvc;

namespace FixMyArea.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TestController : ControllerBase
{
    [HttpGet]
    public IActionResult Get()
    {
        return Ok(new
        {
            message = "FixMyArea Controller Routing & Swagger is Operational!",
            status = "Active",
            version = "1.0",
            serverTime = DateTime.UtcNow
        });
    }
}
