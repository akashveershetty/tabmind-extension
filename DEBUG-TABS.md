# Debugging Tab Count Issues

## Quick Debug Steps

1. **Open Chrome DevTools**:
   - Right-click in the side panel → "Inspect"
   - Go to the "Console" tab

2. **Test the Extension**:
   - Click "Capture" button
   - Look for console logs showing tab counts
   - Click "AI Analyze" to see categorization results

3. **Check Console Output**:
   You should see logs like:
   ```
   Total tabs found: 25
   Tabs from all windows: 25
   Analyzing tabs: 25
   Categorized tabs: 25
   Displaying results for tabs: 25
   Categories found: 8
   Category breakdown: work: 5, learning: 3, entertainment: 4, ...
   ```

## Common Issues & Solutions

### Issue: Only 10 tabs showing
**Possible Causes:**
1. **Chrome Window Limit**: Chrome limits tabs per window (~100), but extensions should access all
2. **Permission Issues**: Extension might not have access to all tabs
3. **Window-specific Query**: Query might only get current window tabs

**Solutions:**
1. **Check Console**: Look for error messages
2. **Try Refresh**: Click "Refresh" button to re-query tabs
3. **Check Permissions**: Ensure extension has "tabs" permission
4. **Multiple Windows**: If you have tabs in multiple Chrome windows, the extension should find them all

### Issue: No tabs found
**Possible Causes:**
1. **No Open Tabs**: Make sure you have tabs open
2. **Extension Not Loaded**: Check if extension is properly loaded
3. **Permission Denied**: Chrome might be blocking tab access

**Solutions:**
1. **Open Some Tabs**: Open a few test tabs
2. **Reload Extension**: Go to `chrome://extensions/` and reload the extension
3. **Check Console**: Look for error messages

### Issue: Tabs not categorizing
**Possible Causes:**
1. **No Tabs Captured**: Click "Capture" first
2. **JavaScript Error**: Check console for errors
3. **Empty Tab Data**: Tabs might not have proper title/URL

**Solutions:**
1. **Click "Capture"**: Make sure to capture tabs first
2. **Check Console**: Look for JavaScript errors
3. **Try "Refresh"**: Use the refresh button to re-analyze

## Testing Steps

1. **Open Multiple Tabs**:
   - Open 20+ tabs with different content
   - Mix of work, learning, entertainment sites
   - Some in different Chrome windows

2. **Test the Extension**:
   - Click "Capture" - should show all tabs
   - Click "AI Analyze" - should categorize them
   - Check console for debug info

3. **Verify Results**:
   - Should see multiple categories
   - Each category should show tab count
   - Tabs should be clickable

## Debug Information

The extension now logs detailed information:
- Total tabs found
- Tabs from all windows
- Categorization results
- Category breakdown

Check the console for these logs to understand what's happening.

## Expected Behavior

- **Capture**: Should find all open tabs (no limit)
- **Analyze**: Should categorize all captured tabs
- **Display**: Should show all tabs grouped by category
- **Search**: Should filter through all tabs

If you're still seeing only 10 tabs, please share the console output so I can help debug further!
