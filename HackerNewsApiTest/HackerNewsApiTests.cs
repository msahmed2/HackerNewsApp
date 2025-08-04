using Castle.Core.Configuration;
using HackerNewsApi.Models;
using HackerNewsApi.Services;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Configuration;
using Moq;
using Moq.Protected;
using System.Net;
using System.Net.Http.Json;

namespace HackerNewsApi.Tests
{
    public class HackerNewsApiTests
    {
        private readonly Mock<IHackerNewsService> _mockService;
        private readonly Mock<HttpMessageHandler> _mockHttpMessageHandler;
        private readonly HttpClient _httpClient;
        private readonly IMemoryCache _cache;
        private readonly Microsoft.Extensions.Configuration.IConfiguration _configuration;

        public HackerNewsApiTests()
        {
            _mockService = new Mock<IHackerNewsService>();
            _mockHttpMessageHandler = new Mock<HttpMessageHandler>();

            // Build test configuration
            _configuration = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string>
        {
            { "HackerNewsApiUrlBase", "https://hacker-news.firebaseio.com" },
            { "HackerNewsApiUrlVersion", "/v0/" }
        }).Build();

            // Read base address from configuration
            var baseAddress = _configuration["HackerNewsApiUrlBase"];

            _httpClient = new HttpClient(_mockHttpMessageHandler.Object)
            {
                BaseAddress = new Uri(baseAddress)
            };

            _cache = new MemoryCache(new MemoryCacheOptions());
        }

        [Fact]
        public async Task GetNewestStories_ReturnsStories()
        {
            // Arrange
            var storyIds = new List<int> { 1, 2 };
            var stories = new List<Story>
            {
                new Story { Id = 1, Title = "Test Story 1", Url = "http://example.com", By = "Author1", Time = 1234567890 },
                new Story { Id = 2, Title = "Test Story 2", By = "Author2", Time = 1234567891 }
            };
            _mockHttpMessageHandler.Protected().Setup<Task<HttpResponseMessage>>("SendAsync",ItExpr.IsAny<HttpRequestMessage>(),ItExpr.IsAny<CancellationToken>())
             .Returns((HttpRequestMessage request, CancellationToken token) =>
             {         
                 var content = request.RequestUri!.AbsoluteUri.Contains("item/")
                     ? JsonContent.Create(stories.First(s => request.RequestUri.AbsoluteUri.Contains(s.Id.ToString())))
                     : JsonContent.Create(storyIds);

                 return Task.FromResult(new HttpResponseMessage
                 {
                     StatusCode = HttpStatusCode.OK,
                     Content = content
                 });
             });
            var service = new HackerNewsService(_httpClient, _cache, _configuration);

            // Act
            var result = await service.GetNewestStoriesAsync(1, 2);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(2, result.Count);
        }

        [Fact]
        public async Task SearchStories_ReturnsFilteredStories()
        {
            // Arrange
            var storyIds = new List<int> { 1, 2 };
            var stories = new List<Story>
            {
                new Story { Id = 1, Title = "Test Story 1", Url = "http://example.com", By = "Author1", Time = 1234567890 },
                new Story { Id = 2, Title = "Other Story", By = "Author2", Time = 1234567891 }
            };

            _mockHttpMessageHandler.Protected()
                .Setup<Task<HttpResponseMessage>>(
                    "SendAsync",
                    ItExpr.IsAny<HttpRequestMessage>(),
                    ItExpr.IsAny<CancellationToken>()
                )
                .Returns((HttpRequestMessage request, CancellationToken token) =>
                {
                    var url = request.RequestUri!.AbsoluteUri;

                    if (url.Contains("newstories"))
                    {
                        return Task.FromResult(new HttpResponseMessage
                        {
                            StatusCode = HttpStatusCode.OK,
                            Content = JsonContent.Create(storyIds)
                        });
                    }
                    else if (url.Contains("item/1"))
                    {
                        return Task.FromResult(new HttpResponseMessage
                        {
                            StatusCode = HttpStatusCode.OK,
                            Content = JsonContent.Create(stories[0])
                        });
                    }
                    else if (url.Contains("item/2"))
                    {
                        return Task.FromResult(new HttpResponseMessage
                        {
                            StatusCode = HttpStatusCode.OK,
                            Content = JsonContent.Create(stories[1])
                        });
                    }

                    // fallback
                    return Task.FromResult(new HttpResponseMessage
                    {
                        StatusCode = HttpStatusCode.NotFound
                    });
                });

            var service = new HackerNewsService(_httpClient, _cache, _configuration);

            // Act
            var result = await service.SearchStoriesAsync("Test", 1, 2);

            // Assert
            Assert.Single(result);
            Assert.Equal("Test Story 1", result[0].Title);
        }

    }
}