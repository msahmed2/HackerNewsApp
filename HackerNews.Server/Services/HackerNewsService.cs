using HackerNewsApi.Models;
using Microsoft.Extensions.Caching.Memory;
using System.Net.Http.Json;

namespace HackerNewsApi.Services
{
    public class HackerNewsService : IHackerNewsService
    {
        private readonly HttpClient _httpClient;
        private readonly IMemoryCache _cache;
        private readonly IConfiguration configuration;
        private const string NewStoriesCacheKey = "NewStories";
        private const int CacheDurationMinutes = 5;

        public HackerNewsService(HttpClient httpClient, IMemoryCache cache, IConfiguration configuration)
        {
            _httpClient = httpClient;
            _cache = cache;
            this.configuration = configuration;
        }

        public async Task<List<Story>> GetNewestStoriesAsync(int page, int pageSize)
        {
            var storyIds = await GetNewStoryIdsAsync();
            var startIndex = (page - 1) * pageSize;
            var selectedIds = storyIds.Skip(startIndex).Take(pageSize).ToList();
            return await FetchStoriesAsync(selectedIds);
        }

        public async Task<List<Story>> SearchStoriesAsync(string query, int page, int pageSize)
        {
            var storyIds = await GetNewStoryIdsAsync();
            var stories = await FetchStoriesAsync(storyIds);
            var filteredStories = stories
                .Where(s => !string.IsNullOrEmpty(s.Title) && s.Title.Contains(query, StringComparison.OrdinalIgnoreCase))
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToList();
            return filteredStories;
        }

        private async Task<List<int>> GetNewStoryIdsAsync()
        {
            if (!_cache.TryGetValue(NewStoriesCacheKey, out List<int> storyIds))
            {
                storyIds = await _httpClient.GetFromJsonAsync<List<int>>($"{configuration["HackerNewsApiUrlVesrion"]}newstories.json");
                var cacheEntryOptions = new MemoryCacheEntryOptions()
                    .SetSlidingExpiration(TimeSpan.FromMinutes(CacheDurationMinutes));
                _cache.Set(NewStoriesCacheKey, storyIds, cacheEntryOptions);
            }
            return storyIds;
        }
       
        private async Task<List<Story>> FetchStoriesAsync(List<int> storyIds)
        {
            var fetchTasks = storyIds.Select(id =>
                _httpClient.GetFromJsonAsync<Story>($"{configuration["HackerNewsApiUrlVesrion"]}item/{id}.json")
            ).ToList();

            try
            {
                var fetchedStories = await Task.WhenAll(fetchTasks);

                return fetchedStories
                    .Where(story => story != null && !string.IsNullOrWhiteSpace(story.Title))
                    .ToList();
            }
            catch (Exception ex)
            {
                // Optional: log or handle the error
                Console.WriteLine($"Error fetching stories: {ex.Message}");
                return new List<Story>();
            }
        }
    }
}