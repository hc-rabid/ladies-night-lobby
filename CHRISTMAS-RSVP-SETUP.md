# Christmas RSVP Setup

The two event pages write to separate tabs in the same spreadsheet:

[Lobby Christmas RSVP](https://docs.google.com/spreadsheets/d/18L0A4nxakI8ZQH7vNVbTn1rSUKRa6VJ0a_WSUuET6nU/edit?gid=0#gid=0)

- `index.html` sends general RSVPs to **General RSVPs**.
- `vip.html` sends VIP RSVPs to **VIP RSVPs**.

Rename the spreadsheet **Lobby Christmas RSVP** if it does not already have that title. The Apps Script creates either tab if missing and adds the expected headers without deleting existing columns.

## Deploy the Apps Script

For an existing deployment: update its source from `google-apps-script.js`, then choose **Deploy > Manage deployments > Edit > New version > Deploy**. Authorize the new **Send email as you** permission for MailApp when prompted. Keep the existing web app URL. The next RSVP adds the **Instagram Handle** column automatically. Emails are sent by the deployment owner's account after the RSVP is saved; if the email quota is exhausted the reservation still counts.

1. Open the spreadsheet and choose **Extensions > Apps Script**.
2. Replace the editor contents with the full contents of `google-apps-script.js`, then save.
3. Choose **Deploy > New deployment**. Select the gear icon, then **Web app**.
4. Set **Execute as** to **Me** and **Who has access** to **Anyone**, then deploy.
5. Approve the requested spreadsheet permissions and copy the deployed URL ending in `/exec`.

## Connect and Test the Pages

1. In `vip-rsvp.js`, replace `PASTE_DEPLOYED_WEB_APP_URL_HERE` with the deployed `/exec` URL.
2. Publish `index.html`, `vip.html`, `styles.css`, `script.js`, `vip-rsvp.js`, `logo.png`, `snowflakes.svg`, `christmas-market-general.ics`, and `christmas-market.ics`. The Apps Script source is pasted into Apps Script; it does not need to be hosted with the site.
3. Submit one test RSVP from `index.html` and confirm it appears in **General RSVPs**.
4. Submit one test RSVP from `vip.html` and confirm it appears in **VIP RSVPs**.

If you edit the Apps Script after deployment, choose **Deploy > Manage deployments > Edit**, select **New version**, and deploy the update. The website endpoint usually stays the same unless you create a new deployment.
