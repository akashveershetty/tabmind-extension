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
    clean: true
  },
  optimization: {
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendor',
          chunks: 'all',
          priority: 10
        },
        aiService: {
          test: /[\\/]src[\\/]services[\\/]gemini/,
          name: 'ai-service',
          chunks: 'async',
          priority: 20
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
      chunks: ['popup']
    }),
    new HtmlWebpackPlugin({
      template: './src/sidepanel.html',
      filename: 'sidepanel.html',
      chunks: ['sidepanel']
    }),
    new HtmlWebpackPlugin({
      template: './demo.html',
      filename: 'demo.html',
      chunks: ['demo']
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
    }),
  ],
  resolve: {
    extensions: ['.js', '.jsx']
  }
};

