# CI/CD với GitHub Actions và Vercel

Pipeline có hai phần:

- Pull request và push vào `main`: chạy lint, TypeScript và build Next.js.
- Sau khi CI của `main` thành công: deploy production lên Vercel.

## Thiết lập một lần

1. Tạo project trên Vercel hoặc liên kết thư mục này bằng Vercel CLI:

   ```bash
   npx vercel link
   ```

2. Mở `.vercel/project.json` sau khi liên kết và lấy:

   - `orgId` → GitHub secret `VERCEL_ORG_ID`
   - `projectId` → GitHub secret `VERCEL_PROJECT_ID`

3. Tạo access token trong Vercel Account Settings → Tokens và lưu thành
   GitHub secret `VERCEL_TOKEN`.

4. Thêm ba secret tại GitHub repository → Settings → Secrets and variables →
   Actions.

5. Push workflow lên nhánh `main`. Từ lần tiếp theo, CI/CD sẽ tự chạy.

## Lưu ý

- Workflow deploy cũng có thể chạy thủ công trong tab Actions.
- Nếu project đã bật Vercel Git Integration, hãy tắt automatic production
  deployment để tránh một commit được deploy hai lần. Workflow GitHub Actions
  này đã đảm nhiệm việc deploy.
- Lệnh kiểm tra tương đương ở máy local:

  ```bash
  npm run ci
  ```

- Local hiện tại vẫn dùng `npm run dev`. Vercel dùng riêng
  `npm run build:vercel`.
