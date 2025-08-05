# Safe Browser - Firefox Child Content Filter Extension

A Firefox browser extension that protects children from inappropriate content by filtering searches and blocking access to adult content.

## Features

- **Real-time Search Filtering**: Blocks inappropriate searches across major search engines (Google, Bing, DuckDuckGo, Yahoo, etc.)
- **Content Filtering**: Filters inappropriate text content on web pages
- **Customizable Keywords**: Parents can add custom keywords to block
- **Safe Redirect**: When inappropriate content is detected, users are redirected to a child-friendly page
- **Parent Control Panel**: Easy-to-use popup interface for managing settings
- **Form Monitoring**: Prevents submission of forms containing inappropriate content

## Installation

### For Development/Testing

1. Clone or download all the extension files to a folder
2. Open Firefox and navigate to `about:debugging`
3. Click "This Firefox" in the left sidebar
4. Click "Load Temporary Add-on"
5. Navigate to your extension folder and select the `manifest.json` file

### For Permanent Installation

1. Package the extension:
   - Create a ZIP file containing all extension files
   - Ensure `manifest.json` is in the root of the ZIP

2. Sign the extension (optional but recommended):
   - Visit https://addons.mozilla.org/developers/
   - Submit your extension for signing

3. Install the signed extension in Firefox

## File Structure

```
safe-browser-extension/
├── manifest.json          # Extension configuration
├── background.js          # Main filtering logic
├── content.js            # Content page monitoring
├── popup.html            # Parent control panel UI
├── popup.js              # Control panel functionality
├── blocked.html          # Warning page for blocked content
├── keywords.json         # Keyword database (optional)
├── keyword_manager.py    # Python tool for keyword management
└── README.md            # This file
```

## Usage

### For Parents

1. **Access Control Panel**: Click the extension icon in the Firefox toolbar
2. **Test Keywords**: Enter any word in the test field to check if it would be blocked
3. **Add Custom Keywords**: Add additional keywords specific to your needs
4. **View Blocked Keywords**: See a sample of currently blocked terms

### For Kids

- Browse normally - inappropriate searches will be automatically blocked
- If a search is blocked, they'll see a friendly message and suggestions for safe sites
- Can use the "Go Back" button or visit suggested educational sites

### Python Keyword Manager (Optional)

The included Python script helps manage keywords:

```bash
# Add a keyword
python keyword_manager.py add --category violence --keyword "example"

# Remove a keyword
python keyword_manager.py remove --category violence --keyword "example"

# Test a phrase
python keyword_manager.py test --phrase "test search phrase"

# Export keywords for the extension
python keyword_manager.py export

# Generate a report
python keyword_manager.py report

# List all keywords
python keyword_manager.py list
```

## Configuration

### Adding Keywords Programmatically

Edit the `inappropriateKeywords` array in `background.js`:

```javascript
const inappropriateKeywords = [
  'keyword1', 'keyword2', 'multi word phrase',
  // Add more keywords here
];
```

### Customizing Blocked Page

Edit `blocked.html` to customize:
- Warning message
- Suggested safe sites
- Visual appearance

### Adding Search Engines

To monitor additional search engines, add them to the `searchEngines` array in `background.js`:

```javascript
const searchEngines = [
  { name: 'NewEngine', pattern: /newengine\.com\/search.*[?&]q=([^&]+)/i },
  // Add pattern for the new search engine
];
```

## Safe Browsing Tips

1. **Combine with Firefox Parental Controls**: Use alongside Firefox's built-in family safety features
2. **Regular Updates**: Periodically update the keyword list
3. **Communication**: Talk with children about internet safety
4. **Monitor Usage**: Review browsing history periodically
5. **Safe Search**: Enable safe search on search engines

## Troubleshooting

### Extension Not Working
- Ensure the extension is enabled in Firefox
- Check that permissions are granted
- Reload the extension from `about:debugging`

### Keywords Not Blocking
- Check if the keyword is in the list
- Ensure exact spelling matches
- Test using the control panel

### Performance Issues
- Large keyword lists may impact performance
- Consider using categories for better organization
- Clear browser cache if experiencing slowdowns

## Privacy & Security

- All filtering happens locally in the browser
- No data is sent to external servers
- Blocked searches are not logged or stored
- Parent-added keywords stay on the device

## Contributing

To improve the extension:
1. Add more comprehensive keyword lists
2. Improve the content filtering algorithm
3. Add support for more languages
4. Create better UI/UX for the blocked page
5. Add time-based restrictions

## License

This extension is provided as-is for educational and child safety purposes. Feel free to modify and distribute according to your needs.

## Support

For issues or suggestions:
- Check the Firefox extension development documentation
- Review the Web Extensions API documentation
- Test in different Firefox versions

## Important Notes

- This extension provides a basic level of protection but should not be the only safety measure
- Determined users may find ways to bypass the filter
- Regular communication about internet safety is essential
- Consider using alongside other parental control software

---

**Remember**: This tool is part of a comprehensive approach to child internet safety. Technology alone cannot replace parental guidance and open communication.