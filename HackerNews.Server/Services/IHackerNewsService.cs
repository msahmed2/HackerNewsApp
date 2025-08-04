using HackerNewsApi.Models;

namespace HackerNewsApi.Services
{
    public interface IHackerNewsService
    {
        Task<List<Story>> GetNewestStoriesAsync(int page, int pageSize);
        Task<List<Story>> SearchStoriesAsync(string query, int page, int pageSize);
    }
}