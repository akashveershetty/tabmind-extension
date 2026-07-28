const path = require('path');
const webpack = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyPlugin = require('copy-webpack-plugin');

// Load .env file into process.env
require('dotenv').config();

module.exports = {
  entry: {
    popup: './src/popup.js',
    background: './src/background.js',
    content: './src/content.js',
    sidepanel: './src/sidepanel.js',
    demo: './src/demo_entry.js'
  },
  output: {
    path: path.resolve(__dirname, 'dist-local'),
    filename: '[name].js',
    chunkFilename: 'chunks/[name].js',
    publicPath: '',
    clean: true
  },
  optimization: {
    splitChunks: {
      chunks(chunk) {
        // Background service worker and content scripts must be self-contained in MV3
        return chunk.name !== 'background' && chunk.name !== 'content';
      },
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendor',
          chunks: 'all',
          priority: 10
        }
      }
    }
  },
  module: {
    rules: [
      {
        test: /\.(js|jsx)$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: ['@babel/preset-env', '@babel/preset-react']
          }
        }
      },
      {
        test: /\.css$/,
        use: [
          'style-loader',
          'css-loader',
          {
            loader: 'postcss-loader',
            options: {
              postcssOptions: {
                plugins: [
                  require('tailwindcss'),
                  require('autoprefixer'),
                ],
              },
            },
          },
        ]
      }
    ]
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: './src/popup.html',
      filename: 'popup.html',
      chunks: ['vendor', 'popup']
    }),
    new HtmlWebpackPlugin({
      template: './src/sidepanel.html',
      filename: 'sidepanel.html',
      chunks: ['vendor', 'sidepanel']
    }),
    new HtmlWebpackPlugin({
      template: './demo.html',
      filename: 'demo.html',
      chunks: ['vendor', 'demo']
    }),
    new CopyPlugin({
      patterns: [
        { from: "./src/manifest.json", to: "manifest.json" },
        { from: "icons", to: "icons" },
        // Copy assets if needed
      ],
    }),
    new webpack.DefinePlugin({
      'process.env.GEMINI_API_KEY': JSON.stringify(process.env.GEMINI_API_KEY || ''),
      'process.env.OPENAI_API_KEY': JSON.stringify(process.env.OPENAI_API_KEY || ''),
      'process.env.ANTHROPIC_API_KEY': JSON.stringify(process.env.ANTHROPIC_API_KEY || ''),
      'process.env.POSTHOG_API_KEY': JSON.stringify(process.env.POSTHOG_API_KEY || ''),
      'process.env.POSTHOG_HOST': JSON.stringify(process.env.POSTHOG_HOST || 'https://us.i.posthog.com'),
      'process.env': JSON.stringify({})
    }),
  ],
  resolve: {
    extensions: ['.js', '.jsx']
  }
};

