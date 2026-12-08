require "test_helper"

class LandingTest < ActionDispatch::IntegrationTest
  setup do
    # bin/ci and GitHub CI set CI and start the SSR server, so there a stopped server must fail the test.
    skip "Start the SSR server (bin/dev) to run this test" unless ENV["CI"] || ssr_server_running?
  end

  test "renders the todo items through the SSR server" do
    get root_path

    assert_response :success
    assert_select ".todo-item", 4
    assert_select ".todo-item .name", text: "Foobar"
    assert_select ".todo-item .name", text: "Fixture item"
  end

  private
    def ssr_server_running?
      health_url = URI.join(ApplicationController.helpers.ssr_server_url, "/health")
      Net::HTTP.get_response(health_url).is_a?(Net::HTTPSuccess)
    rescue SystemCallError
      false
    end
end
