const { test, expect } = require('@playwright/test');
require('dotenv').config();

// 🔥 ADD THIS (SESSION USE)
test.use({ storageState: 'auth.json' });

let page;

test.beforeAll(async ({ browser }) => {
  const context = await browser.newContext({
    storageState: 'auth.json' // 🔥 IMPORTANT
  });

  page = await context.newPage();

  await page.goto(process.env.BASE_URL);

  // Popup
  const okBtn = page.getByRole('button', { name: /okay/i });
  if (await okBtn.isVisible().catch(() => false)) {
    await okBtn.click();
  }
});

test.afterAll(async () => {
  await page.close();
});


// 🔥 KEEP LOGIN FUNCTION (BUT NOT USED NOW)
async function login(page) {
  await page.getByRole('button', { name: /log in/i }).click();

  const emailInput = page.locator('input[type="email"], input[type="text"]').first();
  const passwordInput = page.locator('input[type="password"]');

  await emailInput.fill(process.env.USER_EMAIL);
  await passwordInput.fill(process.env.USER_PASSWORD);

  const submitBtn = page.locator('form').getByRole('button', { name: /^log in$/i });

  const [response] = await Promise.all([
    page.waitForResponse(res =>
      res.url().includes('login') || res.url().includes('auth')
    ),
    submitBtn.click()
  ]);

  console.log("Login API status:", response.status());
  console.log("✅ Login SUCCESS");
}


// ✅ TEST 1 - Homepage
test('Step 1: Homepage Load', async () => {
  await expect(page).toHaveURL(process.env.BASE_URL);
  console.log("Homepage loaded");
});



//  TEST 3 - Open Profile
test('Step 3: Open Profile', async () => {

  // 🔹 wait for page stable
  await page.waitForLoadState('domcontentloaded');

  // 🔹 wait for profile button visible instead of URL
  const profileBtn =
    page.getByRole('button', { name: /profile|account|user/i })
      .or(page.locator('[class*="avatar"], [class*="user"], [class*="profile"]'));

  await profileBtn.first().waitFor({ state: 'visible', timeout: 10000 });

  await profileBtn.first().click();

  console.log('Profile clicked');
});
// TEST 4 - Edit Profile (FINAL)
test('Edit Main Profile Info', async () => {

  console.log(" Edit Main Profile");
  await page.waitForLoadState('domcontentloaded');
  await page.getByRole("button").nth(1).click();
  const uploadBtn = page.locator('xpath=/html/body/app-root/app-profile-edit/div/div[2]/div/div/form/div[1]/div/p-fileupload/div/span/span');
  await uploadBtn.waitFor({ state: 'visible' });
  await uploadBtn.click({ force: true });
  console.log("📸 Upload button clicked");


  // 🔹 Upload image
  const profileFileInput = page.locator('input[type="file"]').first();
  await profileFileInput.setInputFiles('uploads/images.jpeg');
  console.log(" Profile image uploaded");

  // 🔹 Username
  const usernameField = page.locator("#userName");
  await usernameField.fill("Raj8930");
  console.log("Username Updated");

  // 🔹 Name
  const nameField = page.getByLabel("Name");
  await nameField.fill("Rajkumar Halder");
  console.log("Name Updated");


  // 🔹 Country
  const countryField = page.locator('label:has-text("Country")')
    .locator('..')
    .locator('div')
    .first();
  await countryField.click();
  console.log("🌍 Country dropdown opened");
  const indiaOption = page.locator('text=united states').last();
  await indiaOption.waitFor({ state: 'visible' });
  await indiaOption.click();
  console.log("✅ Country Updated ");


  // 🔹 Update
  const updateBtn = page.getByRole('button', { name: /update/i });
  await updateBtn.waitFor({ state: 'visible' });
  await updateBtn.click();
  console.log("💾 Profile updated");


//SocialMedia
await page.getByRole("button").nth(2).click();
await page.waitForTimeout(1000);
await page.locator("i").first().click();
await page.getByRole("textbox",{name: "Instagram"}).click();
await page.getByRole("textbox",{name: "Instagram"}).fill("Raj");
await page.waitForTimeout(1000);

// 🔹 YouTube Social
const youtubeField = page.getByLabel("YouTube");
await youtubeField.waitFor();
await youtubeField.fill("Rajkumar");
console.log("✅ YouTube updated");

// 🔹 Pinterest Social
const pinterestField = page.getByLabel("Pinterest");
await pinterestField.waitFor();
await pinterestField.fill("Rajkuar");
console.log("✅ Pinterest updated");

// 🔹 Facebook Social
const facebookField = page.getByLabel("Facebook");
await facebookField.waitFor();
await facebookField.fill("Raj");
console.log("✅ Facebook updated");

// 🔹 TikTok Social
await page.getByLabel("TikTok").fill("Raj");
console.log("✅ TikTok updated");

// 🔹 SUCCESS CHECK
const saveBtn = page.getByRole('button', { name: /save changes/i });
await Promise.all([
  page.waitForLoadState('networkidle'),
  saveBtn.click()
]);
console.log("💾 Profile saved successfully");
await page.getByRole("button").nth(3).click();


// Click About section
await page.locator('.pi.pi-pencil.mr-2').first().click();
await page.waitForTimeout(1000);
const aboutMe = process.env.ABOUT_ME;
if (!aboutMe) {
  throw new Error("ABOUT_ME missing in .env");
}
const aboutMeTextArea = page.locator(
  'xpath=/html/body/app-root/app-details/p-dialog/div/div/div[2]/div/form/div/textarea'
);
await expect(aboutMeTextArea).toBeVisible({ timeout: 15000 });
await aboutMeTextArea.click();
await aboutMeTextArea.clear();
await aboutMeTextArea.fill(aboutMe);
// Save changes
await page.getByRole('button', { name: 'Save' }).click();
console.log("✅ About me updated");
// Optional wait
await page.waitForTimeout(6000);
test.setTimeout(60000);
 
//Country Visited#########################################################

const editIcon = page.locator(
  'xpath=/html/body/app-root/app-details/div/div[4]/div/div[1]/i'
);
await editIcon.waitFor({ state: 'visible' });
await editIcon.click();
console.log("✏️ Countries edit opened");


// 🔹 modal
const countryModal = page.getByRole('dialog');
await countryModal.waitFor({ state: 'visible' });
const searchInput = page.locator(
  'xpath=/html/body/app-root/app-details/p-dialog[1]/div/div/div[2]/div[1]/div/input'
);
await expect(searchInput).toBeVisible();
// 🔹 countries list
const countries = ["India", "China", "Nepal"];
for (const name of countries) {
  // 🔹 search
  await searchInput.click();
  await searchInput.fill('');
  await searchInput.type(name, { delay: 100 });

  await page.waitForTimeout(500);

  // 🔹 select country (loose match for safety)
  const option = page.locator('span, div').filter({ hasText: name }).first();
  await option.waitFor({ state: 'visible', timeout: 10000 });
  await option.click({ force: true });
  console.log(`✅ ${name} selected`);
  await page.waitForTimeout(500);
}
// 🔹 save AFTER all selections
const countrySaveBtn = countryModal.getByRole("button", { name: /save/i });
await countrySaveBtn.waitFor({ state: 'visible' });
await countrySaveBtn.click();
console.log("💾 Countries saved");
await countryModal.waitFor({ state: 'hidden' });

// //Travel Photo Direct Upload ########################################

// 🔹 wait modal close
await countryModal.waitFor({
  state: 'hidden'
});

await page.waitForLoadState('domcontentloaded');

await page.waitForTimeout(3000);


// 🔹 click Travel Photos edit icon
const photoEditIcon = page.locator(
  'xpath=/html/body/app-root/app-details/div/div[5]/div/div[1]/i'
);

await photoEditIcon.waitFor({
  state: 'visible',
  timeout: 30000
});

await photoEditIcon.scrollIntoViewIfNeeded();

await photoEditIcon.click({
  force: true
});

console.log("📸 Travel Photos edit opened");


// 🔹 wait upload section open
await page.waitForTimeout(3000);


// 🔹 direct upload without popup
const directUploadInput = page.locator(
  'input[type="file"]'
).last();

await directUploadInput.setInputFiles(
  'uploads/images.jpeg'
);

console.log("🖼️ Travel photo uploaded directly");


// 🔹 wait upload processing
await page.waitForTimeout(8000);


// 🔹 trigger UI refresh
await page.locator('body').click({
  position: { x: 10, y: 10 }
});

console.log("✅ Travel photo upload rendering triggered");




// // Click Eye ******************************************************************
await page.waitForTimeout(2000);


// 🔹 click save
const eyeBtn = page.getByRole("button", { name: /save/i });

await eyeBtn.waitFor({ state: 'visible' });
await eyeBtn.click();

console.log("💾 Travel photo saved");
await page.waitForLoadState('networkidle');

// 🔹 locator (your XPath)
const eyeIcon = page.locator(
  'xpath=/html/body/app-root/app-details/div/div[6]/div/div[1]/div[2]'
);
await eyeIcon.scrollIntoViewIfNeeded();
await eyeIcon.waitFor({ state: 'visible', timeout: 15000 });
await eyeIcon.click();

console.log("👁️ Eye icon clicked");

//Interests ***************************************************************
await page.waitForLoadState('networkidle');
const interestsEditIcon = page.locator(
  'xpath=/html/body/app-root/app-details/div/div[7]/div/div[1]/i'
);

await interestsEditIcon.waitFor({ state: 'visible', timeout: 15000 });
await interestsEditIcon.scrollIntoViewIfNeeded();
await interestsEditIcon.click();
console.log("🎯 Interests edit opened");
const modal = page.getByRole('dialog');
await modal.waitFor({ state: 'visible', timeout: 15000 });
await page.waitForTimeout(1000);


// 🔹 function to select interest
const selectInterest = async (name) => {
  // 🔹 search input (if exists)
  const searchInput = modal.locator('input').first();
  await searchInput.fill('');
  await searchInput.fill(name);
  // 🔹 select option
  const option = modal.getByText(name, { exact: true });
  await option.waitFor({ state: 'visible' });
  await option.click();
  console.log(`✅ ${name} selected`);

  await page.waitForTimeout(500);
  };
// 🔹 select multiple interests
await selectInterest("Adventure");
await selectInterest("Photography");
await selectInterest("Foodie");


// 🔹 save
const interestsSaveBtn = modal.getByRole("button", { name: /save/i });

await interestsSaveBtn.waitFor({ state: 'visible' });
await interestsSaveBtn.click();

console.log("💾 Interests saved");



// // language Select ****************************************

// await page.waitForLoadState('networkidle');

// // 🔹 click language edit
// const languageEditIcon = page.locator(
//   'xpath=/html/body/app-root/app-details/div/div[8]/div/div[1]/i'
// );

// await languageEditIcon.waitFor({ state: 'visible', timeout: 15000 });
// await languageEditIcon.scrollIntoViewIfNeeded();
// await languageEditIcon.click();

// console.log("🌐 Language edit opened");


// // 🔹 modal
// const languageModal = page.getByRole('dialog');
// await languageModal.waitFor({ state: 'visible', timeout: 15000 });

// await page.waitForTimeout(1000);


// // 🔹 function to select language (SAME AS INTEREST)
// const selectLanguage = async (name) => {

//   const searchInput = languageModal.locator('input').first();

//   await searchInput.fill('');
//   await searchInput.fill(name);

//   // 🔥 SAME LOGIC AS INTEREST
//   const option = languageModal.getByText(name, { exact: true });

//   await option.waitFor({ state: 'visible' });
//   await option.click();

//   console.log(`✅ ${name} selected`);

//   await page.waitForTimeout(500);
// };


// // 🔹 select multiple languages
// await selectLanguage("Bengali");
// await selectLanguage("English");
// await selectLanguage("Chinese");


// // 🔹 save
// const languageSaveBtn = languageModal.getByRole("button", { name: /save/i });

// await languageSaveBtn.waitFor({ state: 'visible' });
// await languageSaveBtn.click();

// console.log("💾 Languages saved");

// //Bucket List*****************************************************************

// // 🔹 click edit (your XPath)
// const bucketEditIcon = page.locator(
//   'xpath=/html/body/app-root/app-details/div/div[9]/div/div[1]/i'
// );

// await bucketEditIcon.waitFor({ state: 'visible' });
// await bucketEditIcon.click({ force: true });

// console.log("🧳 Bucket edit opened");


// // 🔹 wait modal
// const bucketModal = page.getByRole('dialog').last();
// await bucketModal.waitFor({ state: 'visible' });


// // 🔹 search input (your XPath)
// const searchingInput = page.locator(
//   'xpath=/html/body/app-root/app-details/p-dialog[2]/div/div/div[2]/div[1]/div/input'
// );

// await searchingInput.waitFor({ state: 'visible' });


// // 🔹 countries
// const countrie = ["India", "China", "Nepal"];

// for (const name of countrie) {

//   // 🔹 search
//   await searchingInput.click();
//   await searchingInput.fill('');
//   await searchingInput.type(name);

//   await page.waitForTimeout(300);

//   // 🔹 select option (inside modal)
//   const option = bucketModal.getByText(name).first();

//   await option.waitFor({ state: 'visible' });
//   await option.click({ force: true });

//   console.log(`✅ ${name} selected`);
// }


// // 🔹 save
// const bucsaveBtn = bucketModal.getByRole("button", { name: /save/i });

// await bucsaveBtn.waitFor({ state: 'visible' });
// await bucsaveBtn.click();

// console.log("💾 Bucket saved");


// // 🔹 wait modal close
// await bucketModal.waitFor({ state: 'hidden' });


// // 🔹 open Airport edit
// const airportEditIcon = page.locator(
//   'xpath=/html/body/app-root/app-details/div/div[10]/div/div[1]/i'
// );

// await airportEditIcon.waitFor({ state: 'visible' });
// await airportEditIcon.scrollIntoViewIfNeeded();
// await airportEditIcon.click({ force: true });

// console.log("✈️ Airport edit opened");


// // 🔹 wait modal
// const airportModal = page.getByRole('dialog').last();
// await airportModal.waitFor({ state: 'visible' });


// // 🔹 search input (your XPath)
// const airportSearchInput = page.locator(
//   'xpath=/html/body/app-root/app-details/p-dialog[3]/div/div/div[2]/div[1]/div/input'
// );

// await airportSearchInput.waitFor({ state: 'visible' });


// // 🔹 airports to select
// const airports = ["Kolkata", "Delhi", "Dubai"];

// for (const name of airports) {

//   // 🔹 search airport
//   await airportSearchInput.click();
//   await airportSearchInput.fill('');
//   await airportSearchInput.type(name);

//   await page.waitForTimeout(300);

//   // 🔹 select airport (inside modal)
//   const option = airportModal.getByText(name).first();

//   await option.waitFor({ state: 'visible' });
//   await option.click({ force: true });

//   console.log(`✅ ${name} selected`);
// }


// // 🔹 save
// const airportSaveBtn = airportModal.getByRole("button", { name: /save/i });

// await airportSaveBtn.waitFor({ state: 'visible' });
// await airportSaveBtn.click();

// console.log("💾 Airports saved");


// // 🔹 wait modal close
});


test('Step 5: Create Trip', async ({ browser }) => {

  test.setTimeout(90000);

  // 🔥 login session
  const context = await browser.newContext({
    storageState: 'auth.json'
  });

  const page = await context.newPage();

  await page.goto(process.env.BASE_URL);

  console.log("🌐 Step 5 page loaded");


  // 🔥 wait UI stable
  await page.waitForLoadState('domcontentloaded');

  await page.locator('.progressContainer')
    .waitFor({ state: 'hidden' })
    .catch(() => {});


  // 🔹 Step 1: My Trips
  const myTrips = page.getByRole('link', { name: /my trips/i });

  await myTrips.waitFor({ state: 'visible', timeout: 15000 });
  await myTrips.click();

  console.log("🧭 My Trips opened");


  // 🔥 small wait
  await page.waitForTimeout(1000);


  // 🔹 Step 2: Create Trip
  const createTripBtn = page.locator(
    'xpath=/html/body/app-root/app-header/div/div/div/div[3]/div/button'
  );

  await createTripBtn.waitFor({
    state: 'visible',
    timeout: 15000
  });

  await createTripBtn.scrollIntoViewIfNeeded();

  await createTripBtn.click({ force: true });

  console.log("➕ Create Trip opened");


  // 🔥 wait modal/page open
  await page.waitForTimeout(1000);

// 🔹 Step 3: Public
const publicBtn = page.getByText('Public', { exact: true });

await publicBtn.waitFor({ state: 'visible' });
await publicBtn.click({ force: true });

console.log("🌐 Public selected");


// 🔹 Step 4: City
const cityInput = page.locator('input[type="text"]').first();

await cityInput.waitFor({ state: 'visible' });

await cityInput.click();
await cityInput.fill('Kolkata');

console.log("🌍 City typed");


// 🔥 wait dropdown suggestion
const cityOption = page.getByText('Kolkata', { exact: true }).last();

await cityOption.waitFor({
  state: 'visible',
  timeout: 10000
});

await cityOption.click({ force: true });

console.log("✅ City selected");


// 🔹 Step 5: Start Date
const startDateInput = page.locator('input').nth(1);

await startDateInput.click();

await startDateInput.pressSequentially('10/05/2026');

await startDateInput.press('Enter');

console.log("📅 Start date selected");


// 🔹 Step 6: End Date
const endDateInput = page.locator('input').nth(2);

await endDateInput.click();

await endDateInput.pressSequentially('20/05/2026');

await endDateInput.press('Enter');

console.log("📅 End date selected");


// 🔹 Step 7: Number of People
const peopleInput = page.locator('input').nth(3);

await peopleInput.fill('5');

console.log("👥 People set");


// 🔹 Step 8: Currency dropdown
const currencyDropdown = page.locator('.p-dropdown').last();

await currencyDropdown.waitFor({ state: 'visible' });

await currencyDropdown.click();


// 🔹 dropdown panel
const currencyPanel = page.locator('.p-dropdown-panel').last();

await currencyPanel.waitFor({ state: 'visible' });


// 🔹 select INR
await currencyPanel.getByText('INR', { exact: true }).click();

console.log("💱 Currency selected");


// 🔹 Step 9: Create Trip button
const createBtn = page.getByRole('button', { name: /create trip/i }).last();

await createBtn.waitFor({ state: 'visible' });

await createBtn.click({ force: true });

await createBtn.click();

console.log("💾 Trip created successfully");

//Open My Trip *********************************************************************************
await page.waitForTimeout(2000);

// 🔹 go to My Trips
const myTripsAgain = page.getByRole('link', { name: /my trips/i });

await myTripsAgain.waitFor({
  state: 'visible',
  timeout: 15000
});

await myTripsAgain.click();

console.log("🧭 Returned to My Trips");


// 🔥 wait trips/cards load
await page.waitForTimeout(3000);


// 🔹 locate created trip
const createdTripCard = page.getByText('Kolkata').first();

await createdTripCard.waitFor({
  state: 'visible',
  timeout: 15000
});

await createdTripCard.scrollIntoViewIfNeeded();
await createdTripCard.click({ force: true });
console.log("✅ Created trip clicked");
await page.waitForLoadState('networkidle');

console.log("🎉 Trip details page opened");

console.log("🔍 Search opened");



// 🔹 click Description Edit button
const descriptionEditBtn = page.locator(
  'xpath=/html/body/app-root/app-tour-details/div/div/div/app-tour-details-init/div/div[2]/div/div/div[1]/div/div[1]/div/button'
);

await descriptionEditBtn.click({ force: true });
console.log("📝 Description edit opened");
// 🔹 textarea
const descriptionTextArea = page.locator('textarea');
await descriptionTextArea.fill(
  'This Kolkata trip description was updated using Playwright automation.'
);
console.log("✍️ Description updated");


// 🔹 save
await page.getByRole('button', { name: /save/i }).click();
console.log("💾 Description saved");
// 🔹 wait update
await page.waitForTimeout(2000);



// 🔹 click trip edit button
const tripEditBtn = page.locator(
  'xpath=/html/body/app-root/app-tour-details/div/div/div/app-tour-details-init/div/div[2]/div/div/div[1]/div/div[2]/button'
);

await tripEditBtn.click({ force: true });

console.log("✏️ Trip edit opened");


// 🔹 wait edit form
await page.waitForTimeout(2000);


// 🔹 Edit Start Date
const editStartDateInput = page.locator('input').nth(0);

await editStartDateInput.click({ force: true });

await page.keyboard.press('Control+A');
await page.keyboard.press('Backspace');

await page.keyboard.type('15/05/2026');

await page.keyboard.press('Enter');

console.log("📅 Start date updated");


// 🔹 Edit End Date
const editEndDateInput = page.locator('input').nth(1);

await editEndDateInput.click({ force: true });

await page.keyboard.press('Control+A');
await page.keyboard.press('Backspace');

await page.keyboard.type('25/05/2026');

await page.keyboard.press('Enter');

console.log("📅 End date updated");

// 🔹 Number of People
const editPeopleInput = page.locator('input').nth(2);
await editPeopleInput.fill('4');
console.log("👥 People updated");

// 🔹 Save
await page.getByRole('button', { name: /save/i }).last().click();
console.log("💾 Trip edit saved");
// 🔹 wait update
await page.waitForTimeout(2000);


// Setting Enable & Disebel**********************************************************
const settingsEditBtn = page.locator(
  'xpath=/html/body/app-root/app-tour-details/div/div/div/app-tour-details-init/div/div[2]/div/div/div[1]/div/div[3]/div[3]/div'
);

await settingsEditBtn.click({ force: true });
console.log("⚙️ Settings opened");
await page.waitForTimeout(2000);

// 🔹 all switches
const switches = page.locator('.p-inputswitch');
const totalSwitches = await switches.count();
for (let i = 0; i < totalSwitches; i++) {
  const currentSwitch = switches.nth(i);
  await currentSwitch.scrollIntoViewIfNeeded();
  // 🔥 skip if already enabled
  const checked = await currentSwitch.getAttribute('class');
  if (checked.includes('p-inputswitch-checked')) {
    console.log(`⚡ Switch ${i + 1} already enabled`);
    continue;
  }

  await currentSwitch.click({ force: true });
  console.log(`✅ Switch ${i + 1} enabled`);
  await page.waitForTimeout(500);
}
console.log("💾 Settings updated");
// 🔹 wait small delay
await page.waitForTimeout(2000);


// Upgrade Planning *****************************************************************
const planningProgressBtn = page.locator(
  'xpath=/html/body/app-root/app-tour-details/div/div/div/app-tour-details-init/div/div[2]/div/div/div[1]/div/div[4]/div/div[3]/div[1]/div[3]/span'
);
await planningProgressBtn.scrollIntoViewIfNeeded();
await planningProgressBtn.click({ force: true });
console.log("📈 Planning progress updated");

// 🔹 wait update
await page.waitForTimeout(2000);

// 🔹 STEP 1 — Premium popup Upgrade
const popupUpgradeBtn = page.getByRole('button', {
  name: /^upgrade$/i
});

await popupUpgradeBtn.waitFor({
  state: 'visible',
  timeout: 15000
});

await popupUpgradeBtn.click({ force: true });
console.log("🚀 Premium Upgrade clicked");


// 🔹 STEP 2 — Membership page open
await page.waitForLoadState('networkidle');
console.log("📄 Membership page opened");

// 🔹 STEP 3 — Upgrade Plan button
const upgradePlanBtn = page.getByRole('button', {
  name: /upgrade plan/i
});

await upgradePlanBtn.waitFor({
  state: 'visible',
  timeout: 15000
});

await upgradePlanBtn.scrollIntoViewIfNeeded();
await upgradePlanBtn.click({ force: true });
console.log("⬆️ Upgrade Plan clicked");


// 🔹 wait yearly section load
await page.waitForTimeout(2000);


// 🔹 STEP 4 — Switch to Yearly
const yearlySwitch = page.locator('.p-inputswitch').first();
await yearlySwitch.scrollIntoViewIfNeeded();
await yearlySwitch.click({ force: true });
console.log("🔄 Yearly switch enabled");


// 🔹 small wait
await page.waitForTimeout(2000);

// 🔹 STEP 5 — Pay Now
const payNowBtn = page.getByRole('button', {
  name: /pay now/i
});

await payNowBtn.waitFor({
  state: 'visible',
  timeout: 15000
});

await payNowBtn.scrollIntoViewIfNeeded();
await payNowBtn.click({ force: true });
console.log("💳 Pay Now clicked");

// 🔹 wait payment page
await page.waitForLoadState('networkidle');
console.log("🎉 Payment flow opened"); 

//_____________________________________________________________________________________________
// 🔹 wait small delay
await page.waitForTimeout(2000);


// 🔹 go to My Trips again
const myTripsReopenBtn = page.getByRole('link', {
  name: /my trips/i
});

await myTripsReopenBtn.waitFor({
  state: 'visible',
  timeout: 15000
});

await myTripsReopenBtn.click();

console.log("🧭 Reopened My Trips");


// 🔹 wait trips load
await page.waitForTimeout(3000);


// 🔹 open created Kolkata trip again
const reopenedKolkataTripCard = page.getByText('Kolkata').first();

await reopenedKolkataTripCard.waitFor({
  state: 'visible',
  timeout: 15000
});

await reopenedKolkataTripCard.scrollIntoViewIfNeeded();

await reopenedKolkataTripCard.click({ force: true });

console.log("✅ Reopened created Kolkata trip");


// 🔹 wait details page
await page.waitForLoadState('networkidle');

console.log("🎉 Reopened Trip Details page");
//________________________________________________________________________________





// // Addopen destination *******************************************************************
// // 🔹 open destination popup
// const addDestinationOpenBtn = page.locator(
//   'xpath=/html/body/app-root/app-tour-details/div/div/div/app-tour-details-init/div/div[4]/div/div/div[2]'
// );

// await addDestinationOpenBtn.waitFor({
//   state: 'visible',
//   timeout: 15000
// });

// await addDestinationOpenBtn.click({ force: true });

// console.log("🌍 Destination popup opened");


// // 🔹 popup dialog
// const destinationPopupDialog = page.getByRole('dialog');

// await destinationPopupDialog.waitFor({
//   state: 'visible',
//   timeout: 15000
// });


// // 🔹 popup input
// const dubaiDestinationInput = destinationPopupDialog.locator('input');

// await dubaiDestinationInput.waitFor({
//   state: 'visible',
//   timeout: 15000
// });

// await dubaiDestinationInput.click();

// await dubaiDestinationInput.fill('Dubai');

// console.log("🏙️ Dubai entered");


// // 🔹 wait suggestions
// await page.waitForTimeout(2000);


// // 🔹 select Dubai
// await page.getByText('Dubai').first().click({
//   force: true
// });

// console.log("✅ Dubai selected");


// // 🔹 save destination
// const destinationPopupSaveBtn = destinationPopupDialog.getByRole(
//   'button',
//   { name: /save/i }
// );

// await destinationPopupSaveBtn.click({
//   force: true
// });

// console.log("💾 Destination saved");


// // 🔹 wait update
// await page.waitForTimeout(2000);



//Trip Memory ********************************************************************
// 🔹 Add Memories button
const addMemoriesUploadBtn = page.getByRole('button', {
  name: /add memories/i
});

await addMemoriesUploadBtn.waitFor({
  state: 'visible',
  timeout: 15000
});

await addMemoriesUploadBtn.scrollIntoViewIfNeeded();

await addMemoriesUploadBtn.click({
  force: true
});

console.log("📸 Add Memories button clicked");

// 🔹 wait upload section open
await page.waitForTimeout(3000);

// 🔹 upload image directly
const memoryUploadFileInput = page.locator(
  'input[type="file"]'
).first();

await memoryUploadFileInput.waitFor({
  state: 'attached',
  timeout: 30000
});

await memoryUploadFileInput.setInputFiles(
  'uploads/trip-memory.jpg'
);

console.log("🖼️ Trip Memory image uploaded");

// 🔹 wait upload complete
await page.waitForTimeout(8000);

// 🔹 Browser back
await page.goBack();

console.log("⬅️ Browser back executed");

// 🔹 wait page load
await page.waitForLoadState('networkidle');

await page.waitForTimeout(10000);


//Cash Expense **************************************************************


// 🔹 Add Expense button using XPath
const addExpenseBtn = page.locator(
  'xpath=/html/body/app-root/app-tour-details/div/div/div/app-tour-details-init/div/div[7]/div[2]/button'
);

// 🔹 wait attached
await addExpenseBtn.waitFor({
  state: 'attached',
  timeout: 30000
});

// 🔹 scroll into view
await addExpenseBtn.scrollIntoViewIfNeeded();

// 🔹 click button
await addExpenseBtn.click({
  force: true
});

console.log("💵 Add Expense button clicked successfully");

// 🔹 wait next section open
await page.waitForTimeout(5000);

// 🔹 Plus Symbol Button Click
const plusSymbolBtn = page.locator(
  'xpath=/html/body/app-root/app-tour-details/div/div/div/app-tour-expense-list/div[1]/div[2]/p-button/button'
);

await plusSymbolBtn.waitFor({
  state: 'attached',
  timeout: 30000
});

// 🔹 scroll into view
await plusSymbolBtn.scrollIntoViewIfNeeded();

// 🔹 click plus button
await plusSymbolBtn.click({
  force: true
});

console.log("➕ Plus symbol button clicked successfully");

// 🔹 wait next popup/section open
await page.waitForTimeout(5000);

//Cash Transaction Form ******************************************************

// 🔹 Total Amount
const totalAmountInput = page.locator('input').nth(0);

await totalAmountInput.waitFor({
  state: 'visible',
  timeout: 30000
});

await totalAmountInput.fill('100');

console.log("💰 Total Amount entered");


// 🔹 Payment Mode Dropdown
const paymentModeDropdown = page.locator(
  'xpath=(//span[contains(text(),"Select Paym")])[1]'
);

await paymentModeDropdown.click({
  force: true
});

await page.waitForTimeout(2000);

// 🔹 Select Card Option
await page.getByText('Credit Card').click({
  force: true
});

console.log("💳 Payment Mode selected");


// 🔹 Category Dropdown
const categoryDropdown = page.locator(
  'xpath=(//span[contains(text(),"Select Cate")])[1]'
);

await categoryDropdown.click({
  force: true
});

await page.waitForTimeout(2000);

// 🔹 Select Food Category
await page.getByText('Food').click({
  force: true
});

console.log("🍔 Category selected");


// 🔹 Expense Date Dropdown
const expenseDateDropdown = page.locator(
  'xpath=(//span[contains(text(),"Choose exp")])[1]'
);

await expenseDateDropdown.click({
  force: true
});

await page.waitForTimeout(2000);

// 🔹 Select Day 2 (11/05/2026)
await page.getByText('Day 2').click({
  force: true
});

console.log("📅 Expense Date selected");


// 🔹 Next Button
const nextBtn = page.getByRole('button', {
  name: /next/i
});

await nextBtn.click({
  force: true
});

console.log("➡️ Next button clicked");

//Cash Transaction Step 2 **********************************************

// 🔹 Wait for Description field
const descriptionInput = page.locator('input').nth(0);

await descriptionInput.waitFor({
  state: 'visible',
  timeout: 30000
});

console.log("✅ Step 2 opened successfully");

// 🔹 Description
await descriptionInput.fill('Food expense during trip');

console.log("📝 Description entered");


// 🔹 Visible Tags Input
const tagsInput = page.locator(
  'input:visible'
).last();

await tagsInput.waitFor({
  state: 'visible',
  timeout: 30000
});

await tagsInput.fill('dinner');

console.log("🏷️ Tag entered");

// 🔹 press Enter
await tagsInput.press('Enter');

console.log("🍽️ Dinner tag selected");

// 🔹 Save Button
const saveBtn = page.getByRole('button', {
  name: /save/i
});
await saveBtn.waitFor({
  state: 'visible',
  timeout: 30000
});
await saveBtn.click({
  force: true
});
console.log("✅ Cash transaction saved successfully");

// 🔹 Points Edit Button Click
const pointsEditBtn = page.locator(
  'xpath=/html/body/app-root/app-tour-details/div/div/div/app-tour-details-init/div/div[7]/div[2]/button'
);

await pointsEditBtn.waitFor({
  state: 'attached',
  timeout: 30000
});

await pointsEditBtn.scrollIntoViewIfNeeded();

await pointsEditBtn.click({
  force: true
});

console.log("🎯 Points edit button clicked successfully");


// 🔹 Plus Symbol Button Click for Points Update
const plussSymbolBtn = page.locator(
  'xpath=/html/body/app-root/app-tour-details/div/div/div/app-tour-expense-list/div[1]/div[2]/p-button/button'
);

await plussSymbolBtn.waitFor({
  state: 'attached',
  timeout: 30000
});

await plussSymbolBtn.scrollIntoViewIfNeeded();

await plussSymbolBtn.click({
  force: true
});

console.log("➕ Points update plus button clicked successfully");


//Points Transaction Step 1 **********************************************

// 🔹 Total Points Spent
const totalPointsInput = page.locator('input').nth(0);

await totalPointsInput.fill('50');

console.log("🎯 Total points entered");


// 🔹 Points Program Dropdown
const pointsProgramDropdown = page.locator(
  'xpath=(//span[contains(text(),"Select Type")])[1]'
);

await pointsProgramDropdown.click({
  force: true
});

console.log("📋 Points program dropdown opened");


// 🔹 Select Aeroplan
await page.getByText('Aeroplan', {
  exact: true
}).click({
  force: true
});

console.log("✈️ Aeroplan selected");


// 🔹 Category Dropdown
const categoryDropdownn = page.locator(
  'xpath=(//span[contains(text(),"Select Cate")])[1]'
);

await categoryDropdownn.click({
  force: true
});

console.log("📂 Category dropdown opened");


// 🔹 Select Flight Category
await page.getByText('Flight', {
  exact: true
}).click({
  force: true
});

console.log("🛫 Flight category selected");


// 🔹 Expense Date Dropdown
const expenseDateDropdownn = page.locator(
  'xpath=(//span[contains(text(),"Choose exp")])[1]'
);

await expenseDateDropdownn.click({
  force: true
});

console.log("📅 Expense date dropdown opened");


// 🔹 Select Day 2
await page.getByText('Day 2').click({
  force: true
});

console.log("📅 Day 2 selected");


// 🔹 Next Button
const nextBtnn = page.getByRole('button', {
  name: /next/i
});

await nextBtnn.click({
  force: true
});

console.log("➡️ Next button clicked");


//Points Transaction Step 2 **********************************************

// 🔹 Description Input
const descriptionInputt = page.locator('input').nth(1);

await descriptionInputt.fill(
  'Flight points transaction added successfully using Aeroplan rewards program.'
);

console.log("📝 Description entered");


// 🔹 Tags Input
const tagsInputt = page.getByPlaceholder('Start typing');

await tagsInputt.fill('flight');

console.log("🏷️ Tag entered");


// 🔹 Upload Receipt Checkbox
const receiptCheckbox = page.locator(
  'input[type="checkbox"]'
).first();

await receiptCheckbox.click({
  force: true
});

console.log("☑️ Receipt checkbox selected");


// 🔹 Upload 3 Images
const receiptUploadInput = page.locator(
  'input[type="file"]'
).last();

await receiptUploadInput.setInputFiles([
  'uploads/trip-memory.jpg',
  'uploads/trip-memory.jpg',
  'uploads/trip-memory.jpg'
]);

console.log("📸 3 receipt images uploaded");


// 🔹 wait upload render
await page.waitForTimeout(10000);


// 🔹 trigger UI refresh
await page.locator('body').click({
  position: { x: 10, y: 10 }
});

console.log("✅ Upload rendering triggered");


// 🔹 Save Button
const saveBtnn = page.getByRole('button', {
  name: /save/i
});

await saveBtnn.click({
  force: true
});

console.log("✅ Points transaction saved successfully");
});
//########################################################################################
test('Step 6: Chat Navigation & Create Chat', async ({ browser }) => {

  test.setTimeout(90000);

  // 🔥 use saved login session
  const context = await browser.newContext({
    storageState: 'auth.json'
  });

  const page = await context.newPage();

  await page.goto(process.env.BASE_URL);

  console.log("🌐 Step 6 page loaded");

  // 🔥 wait UI stable
  await page.waitForLoadState('domcontentloaded');

  await page.locator('.progressContainer')
    .waitFor({ state: 'hidden' })
    .catch(() => {});


  // 🔹 Test 6 Navigation Click
  const test6NavBtn = page.locator(
    'xpath=/html/body/app-root/app-footer/nav/div/a[3]'
  );

  await test6NavBtn.waitFor({
    state: 'attached',
    timeout: 30000
  });

  await test6NavBtn.scrollIntoViewIfNeeded();

  await test6NavBtn.click({
    force: true
  });

  console.log("✅ Test 6 navigation clicked successfully");

  // 🔹 wait next page load
  await page.waitForLoadState('domcontentloaded');


  // 🔹 Create Chat Plus Button
  const createChatPlusBtn = page.locator(
    'xpath=/html/body/app-root/app-header/div/div/div/div[3]/div/button'
  );

  await createChatPlusBtn.waitFor({
    state: 'attached',
    timeout: 30000
  });

  await createChatPlusBtn.scrollIntoViewIfNeeded();

  await createChatPlusBtn.click({
    force: true
  });

  console.log("➕ Create Chat button clicked successfully");

  // 🔹 wait popup/page open
  await page.waitForLoadState('domcontentloaded');
//******************************************************************** *
// 🔹 Select Flight Redemption
const flightRedemptionOption = page.getByText(
  'Flight Redemption'
);

await flightRedemptionOption.waitFor({
  state: 'visible',
  timeout: 30000
});

await flightRedemptionOption.click({
  force: true
});

console.log("✈️ Flight Redemption selected");


// 🔹 Next Button
const nextBtn = page.getByRole('button', {
  name: /next/i
});

await nextBtn.scrollIntoViewIfNeeded();

await nextBtn.click({
  force: true
});

console.log("➡️ Next button clicked successfully");

// 🔹 wait next section open
await page.waitForLoadState('domcontentloaded');



//*******************************************************
// 🔹 Departure Airport
const departureInput = page.locator('input').nth(0);

await departureInput.fill('Kolkata');

console.log("🛫 Departure airport entered");


// 🔹 Arrival Airport
const arrivalInput = page.locator('input').nth(1);

await arrivalInput.fill('Mumbai');

console.log("🛬 Arrival airport entered");


// 🔹 Click page body to close suggestions
await page.locator('body').click();


// 🔹 Select Airlines Dropdown
const airlineDropdown = page.locator(
  'xpath=(//span[contains(text(),"Select Airline")])[1]'
);

await airlineDropdown.click({
  force: true
});

console.log("✈️ Airline dropdown opened");


// 🔹 Select Aer Lingus
await page.getByText('Aer Lingus').click({
  force: true
});

console.log("✈️ Aer Lingus selected");


// 🔹 Select Seat Type Dropdown
const seatTypeDropdown = page.locator(
  'xpath=(//span[contains(text(),"Select Seat")])[1]'
);

await seatTypeDropdown.click({
  force: true
});

console.log("🪑 Seat type dropdown opened");


// 🔹 Select Economy
await page.getByText('Economy', {
  exact: true
}).click({
  force: true
});

console.log("🪑 Economy selected");

console.log("🪑 Economy selected");


// 🔹 Points Input
const pointsInput = page.locator('input').nth(2);

await pointsInput.fill('50');

console.log("🎯 Points entered");


// 🔹 Taxes Input
const taxesInput = page.locator('input').nth(3);

await taxesInput.fill('0');

console.log("💵 Taxes entered");


// 🔹 Cash Price Input
const cashPriceInput = page.locator('input').nth(4);

await cashPriceInput.fill('50');

console.log("💰 Cash price entered");


// 🔹 Continue Button
const continueBtn = page.getByRole('button', {
  name: /continue/i
});

await continueBtn.click({
  force: true
});

console.log("➡️ Continue button clicked successfully");


// 🔹 Add Description Button Click
const addDescriptionBtn = page.locator(
  'xpath=/html/body/app-root/app-details/div/div/div[2]/div[1]/i'
);

await addDescriptionBtn.click({
  force: true
});

console.log("📝 Add Description popup opened");


// 🔹 Description Text Area
const descriptionEditor = page.locator(
  '[contenteditable="true"]'
).first();

await descriptionEditor.click({
  force: true
});

await descriptionEditor.fill(
  'This flight redemption discussion covers a journey from Kolkata to Mumbai using Aer Lingus in Economy class with reward points, taxes, and cash value details included for travel experience sharing.'
);

console.log("✍️ Description entered");


// 🔹 Save Button
const saveDescriptionBtn = page.getByRole('button', {
  name: /save/i
});

await saveDescriptionBtn.click({
  force: true
});

console.log("✅ Description saved successfully");



// 🔹 Image Upload Section
const imageUploadSection = page.locator(
  'xpath=/html/body/app-root/app-details/div/div/div[3]/div/div/div/div/div'
);

await imageUploadSection.click({
  force: true
});

console.log("🖼️ Image upload section clicked");


// 🔹 Real File Input
const imageFileInput = page.locator(
  'input[type="file"]'
).last();

await imageFileInput.setInputFiles(
  'uploads/trip-memory.jpg'
);

console.log("📸 Image selected");


// 🔹 wait upload processing
await page.waitForTimeout(8000);


// 🔹 click body to trigger UI refresh
await page.locator('body').click({
  position: { x: 10, y: 10 }
});

console.log("✅ Upload processing triggered");

// 🔹 Publish Chat Button Click
const publishChatBtn = page.locator(
  'xpath=/html/body/app-root/app-details/div/div/div[2]/div[4]/div'
);

await publishChatBtn.waitFor({
  state: 'attached',
  timeout: 30000
});

await publishChatBtn.scrollIntoViewIfNeeded();

await publishChatBtn.click({
  force: true
});
console.log("🚀 Chat published successfully");



//Chat Message Send **********************************************

// 🔹 Chat Input
const chatInput = page.getByPlaceholder('Say something...');

await chatInput.waitFor({
  state: 'visible',
  timeout: 30000
});

await chatInput.fill(
  'Hello everyone! This is my flight redemption discussion from Kolkata to Mumbai using Aer Lingus.'
);

console.log("💬 Chat message entered");


// 🔹 Send Message Button
const sendMessageBtn = page.locator(
  'button'
).last();

await sendMessageBtn.click({
  force: true
});

console.log("📨 Text message sent successfully");


// 🔹 wait message send
await page.waitForTimeout(3000);



//Chat Image Upload **********************************************

// 🔹 Upload Image Input
const chatImageUploadInput = page.locator(
  'input[type="file"]'
).last();

await chatImageUploadInput.setInputFiles(
  'uploads/trip-memory.jpg'
);

console.log("🖼️ Chat image selected");


// 🔹 wait upload process
await page.waitForTimeout(5000);


// 🔹 trigger UI refresh
await page.locator('body').click({
  position: { x: 10, y: 10 }
});

console.log("✅ Chat image upload triggered");



//Chat Section Draft & Archived **********************************************
// 🔹 Go Back To Home/Main Page
await page.goto(
  'https://tripzinga-frontend-staging.demo.ourproject.work/'
);

console.log("🏠 Home page opened");


// 🔹 wait page stable
await page.waitForLoadState('domcontentloaded');

await page.waitForTimeout(5000);



// 🔹 Chat Section Click
const chatSectionBtn = page.locator(
  'xpath=/html/body/app-root/app-footer/nav/div/a[3]'
);

await chatSectionBtn.waitFor({
  state: 'attached',
  timeout: 30000
});

await chatSectionBtn.click({
  force: true
});

console.log("💬 Chat section opened");


// 🔹 wait chat page load
await page.waitForLoadState('domcontentloaded');

await page.waitForTimeout(5000);



// 🔹 Draft Tab Click
const draftTab = page.locator(
  'text=Drafts'
);

await draftTab.click({
  force: true
});

console.log("📝 Draft tab opened");


// 🔹 wait drafts load
await page.waitForTimeout(3000);



// 🔹 Archived Tab Click
const archivedTab = page.locator(
  'text=Archived'
);

await archivedTab.click({
  force: true
});

console.log("📦 Archived tab opened");


// 🔹 wait archived load
await page.waitForTimeout(3000);



// 🔹 Discover Tab Click
const discoverTab = page.locator(
  'text=Discover'
);

await discoverTab.click({
  force: true
});

console.log("🌐 Discover tab opened");
});