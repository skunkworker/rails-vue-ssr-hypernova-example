source "https://rubygems.org"

gem "rails", "~> 8.1.4"
gem "propshaft"
gem "sqlite3", ">= 2.1"
gem "puma", ">= 5.0"

# Talks to the SSR server in ssr-server/.
gem "httparty"
gem "active_model_serializers", "~> 0.10"

gem "tzinfo-data", platforms: %i[ windows jruby ]

group :development, :test do
  gem "bundler-audit"
  gem "debug", platforms: %i[ mri windows ], require: "debug/prelude"
end
