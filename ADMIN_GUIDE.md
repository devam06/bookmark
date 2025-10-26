# Bookmarkers Club - Admin Guide

## How to Access Admin Panel

### Step 1: Navigate to Website
Open your website in a browser

### Step 2: Click Admin Button
In the top-right navigation bar, click the **"Admin"** button (lock icon)

### Step 3: Enter Password
- A login dialog will appear
- Enter password: `bookclub2024`
- Click "Login"

### Step 4: Access Admin Dashboard
You'll be redirected to the Admin Dashboard where you can:

## Admin Features

### 📚 Manage Books
- **Add New Book**: Click the "+ Add Book" button
  - Title (required)
  - Thumbnail URL (optional - use image URLs from Unsplash or other sources)
  - Category (required - e.g., "Classic", "Science Fiction", "Romance")
  - Tags (optional - comma-separated, e.g., "classic,fiction,drama")
  - Description (required)
  - PDF Link (required - Google Drive link to the book PDF)

- **Delete Books**: Click the trash icon next to any book to remove it

### 📅 Manage Events
- **Add New Event**: Click the "+ Add Event" button
  - Title (required)
  - Event Date & Time (required - use the date picker)
  - Location (required)
  - Thumbnail URL (optional)
  - Description (required)
  - Details (optional - additional information)

- **Delete Events**: Click the trash icon next to any event to remove it

### 🔐 Security
- Admin access is password-protected
- Only users with the admin password can add/delete books and events
- Regular users can only view and comment on books

## Changing Admin Password

To change the admin password:
1. Open `/app/.env` file
2. Find the line: `ADMIN_PASSWORD=bookclub2024`
3. Change `bookclub2024` to your desired password
4. Save the file
5. Restart the server: `sudo supervisorctl restart nextjs`

## Tips for Adding Books

### Getting Book Thumbnails
1. Visit [Unsplash](https://unsplash.com) and search for book-related images
2. Right-click on an image and select "Copy Image Address"
3. Paste the URL in the Thumbnail field

### Google Drive PDF Links
1. Upload your PDF to Google Drive
2. Right-click the file and select "Share"
3. Change permissions to "Anyone with the link can view"
4. Copy the shareable link
5. Paste it in the PDF Link field

**Note**: The PDF link format should be: `https://drive.google.com/file/d/FILE_ID/view`

### Example Book Entry
```
Title: The Hobbit
Thumbnail: https://images.unsplash.com/photo-1544947950-fa07a98d237f
Category: Fantasy
Tags: fantasy,adventure,tolkien
Description: A fantasy adventure about Bilbo Baggins and his journey with dwarves to reclaim their mountain home from the dragon Smaug.
PDF Link: https://drive.google.com/file/d/1abc123xyz/view
```

## Logging Out

To logout from admin:
1. Click the "Logout" button in the top navigation
2. You'll be returned to regular user view
3. Admin features will be hidden

## Troubleshooting

**Q: I forgot the admin password**
A: Check the `.env` file in the `/app` directory for the `ADMIN_PASSWORD` value

**Q: Book images aren't showing**
A: Make sure the thumbnail URL is a direct image link (ends with .jpg, .png, etc.) or is from Unsplash

**Q: PDF links not working**
A: Ensure the Google Drive link has public viewing permissions enabled

**Q: Changes not appearing**
A: Refresh the page to see updates

---

## Current Admin Credentials
- **Password**: `bookclub2024`
- **Access**: Click "Admin" button in navigation

## Need Help?
If you encounter any issues, check the browser console (F12) for error messages.
