// Import the necessary types
import type { $Fetch, FetchOptions } from 'ofetch';

// Define a FetchFactory class that will be used to create fetch instances
class FetchFactory<T> {
  // Declare a private $fetch property of type $Fetch
  private $fetch: $Fetch;

  // Define a constructor that takes a fetcher of type $Fetch as a parameter
  constructor(fetcher: $Fetch) {
    // Assign the fetcher to the $fetch property
    this.$fetch = fetcher;
  }

  // Define an asynchronous call method that takes a method, url, data, and fetchOptions as parameters
  async call(
    method: string,
    url: string,
    data?: object,
    fetchOptions?: FetchOptions<'json'>
  ): Promise<T> {
    let Auth = '';
    if (useCookie('accessToken').value) {
      Auth = `Bearer ${useCookie('accessToken').value}`;
    } else if (useCookie('refreshToken').value) {
      Auth = `Bearer ${useCookie('refreshToken').value}`;
    }

    // Define options object by spreading fetchOptions and adding headers
    const options = {
      ...fetchOptions,
      headers: {
        // Set Accept header to 'application/json'
        Accept: 'application/json',
        // Set Authorization header to the value of the 'accessToken' cookie if it exists, otherwise set it to an empty string
        Authorization: Auth,
      },
    };

    // Call the $fetch method with the url, method, body, and options, and return the result
    return this.$fetch<T>(url, {
      method,
      body: data,
      ...options,
    });
  }
}

// Export the FetchFactory class as the default export
export default FetchFactory;
