using HackerNewsApi.Models;
using HackerNewsApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace HackerNewsApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class HackerNewsController : ControllerBase
    {
        private readonly IHackerNewsService _hackerNewsService;

        public HackerNewsController(IHackerNewsService hackerNewsService)
        {
            _hackerNewsService = hackerNewsService;
        }

        [HttpGet("newest")]
        public async Task<ActionResult<List<Story>>> GetNewestStories(int page = 1, int pageSize = 10)
        {
            var stories = await _hackerNewsService.GetNewestStoriesAsync(page, pageSize);
            return Ok(stories);
        }

        [HttpGet("search")]
        public async Task<ActionResult<List<Story>>> SearchStories(string query, int page = 1, int pageSize = 10)
        {
            if (string.IsNullOrEmpty(query))
            {
                return BadRequest("Query cannot be empty.");
            }
            var stories = await _hackerNewsService.SearchStoriesAsync(query, page, pageSize);
            return Ok(stories);
        }
    }
}