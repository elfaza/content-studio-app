import { test, expect } from "@playwright/test";
test.setTimeout(60000);
test("authentication protects private API", async ({ request }) => {
  expect((await request.get("/api/studio")).status()).toBe(401);
  expect((await request.get('/api/google')).status()).toBe(401);
  expect((await request.get('/api/instagram')).status()).toBe(401);
  expect((await request.post('/api/instagram/sync')).status()).toBe(401);
  expect((await request.get('/api/tiktok')).status()).toBe(401);
  expect((await request.post('/api/tiktok')).status()).toBe(401);
  expect((await request.post('/api/tiktok/sync')).status()).toBe(401);
});

test('Google connection shows an actionable setup message when OAuth is unconfigured',async({page})=>{
  await page.goto('/settings');
  await page.getByLabel('Workspace password').fill(process.env.E2E_PASSWORD||'content-studio-local-2026');
  await page.getByRole('button',{name:'Enter your studio'}).click();
  await page.getByRole('button',{name:'Connect Google',exact:true}).click();
  await expect(page.getByRole('status')).toContainText('Direct Google OAuth is not configured');
});
test("capture, edit, schedule, publish, and record performance", async ({
  page,
}) => {
  const title = "A test story " + Date.now();
  await page.goto("/dashboard");
  await page
    .getByLabel("Workspace password")
    .fill(process.env.E2E_PASSWORD || "content-studio-local-2026");
  await page.getByRole("button", { name: "Enter your studio" }).click();
  await expect(page.getByText("Your studio at a glance")).toBeVisible();
  expect((await (await page.request.get("/api/studio")).json()).mode).toBe(
    "demo",
  );
  await page.getByRole("button", { name: "Capture idea", exact: true }).click();
  await page.getByLabel("Content title", { exact: true }).fill(title);
  await page.getByLabel("Category", { exact: true }).fill("Running");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.goto("/ideas");
  await page.getByLabel("Search content").fill(title);
  await page.getByRole("heading", { name: title, exact: true }).click();
  await page
    .getByLabel("Hook · first 3 seconds")
    .fill("A real story starts here.");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.goto("/pipeline");
  await page.getByLabel("Search content").fill(title);
  await page
    .getByLabel("Change stage for " + title, { exact: true })
    .selectOption("Filming");
  await expect(
    page.getByLabel("Change stage for " + title, { exact: true }),
  ).toHaveValue("Filming");
  await page.goto("/calendar");
  await page.getByRole("button", { name: "Schedule", exact: true }).click();
  await page.getByLabel("Content to schedule").selectOption({ label: title });
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(
    page.getByRole("button").filter({ hasText: title }),
  ).toBeVisible();
  await page.goto("/published");
  await page.getByRole("button", { name: "Add video", exact: true }).click();
  await page.getByLabel("Video title").fill(title);
  await page.getByLabel("Related content idea").selectOption({ label: title });
  await page
    .getByLabel("Instagram post link", { exact: true })
    .first()
    .fill("https://www.instagram.com/reel/test-" + Date.now() + "/");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page
    .getByRole("button", { name: "Record performance", exact: true })
    .click();
  await page.getByLabel("Published video").selectOption({ label: title });
  await page.getByLabel("Views", { exact: true }).fill("0");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.goto("/analytics");
  await expect(
    page.locator(".analytics-table").getByRole("cell").filter({ hasText: title }),
  ).toBeVisible();
});
test("a top organic video opens its latest performance for editing", async ({
  page,
}) => {
  await page.goto("/dashboard");
  await page
    .getByLabel("Workspace password")
    .fill(process.env.E2E_PASSWORD || "content-studio-local-2026");
  await page.getByRole("button", { name: "Enter your studio" }).click();
  await page.locator(".top-organic .row-link").first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Performance ·");
  await expect(dialog.getByLabel("Views", { exact: true })).toBeVisible();
});
test("a brand deal moves from pitching through review to a deal", async ({
  page,
}) => {
  const brand = "Pitch brand " + Date.now();
  await page.goto("/deals");
  await page
    .getByLabel("Workspace password")
    .fill(process.env.E2E_PASSWORD || "content-studio-local-2026");
  await page.getByRole("button", { name: "Enter your studio" }).click();
  await page.getByRole("button", { name: "Add deal" }).click();
  await page.getByLabel("Brand", { exact: true }).fill(brand);
  await page.getByRole("button", { name: "Save deal" }).click();
  const card = page.locator("article", { hasText: brand });
  await expect(card).toContainText("Pitching");
  await card.getByRole("button", { name: "Move to In review" }).click();
  await expect(card).toContainText("In review");
  await card.getByRole("button", { name: "Move to Negotiating" }).click();
  await card.getByRole("button", { name: "Move to Deal" }).click();
  await expect(card).toContainText("Delivery");
  await page.getByRole("button", { name: /^Deal\s+\d/ }).click();
  await expect(card).toBeVisible();
});
test("mobile navigation and idea capture remain usable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/dashboard");
  await page
    .getByLabel("Workspace password")
    .fill(process.env.E2E_PASSWORD || "content-studio-local-2026");
  await page.getByRole("button", { name: "Enter your studio" }).click();
  await expect(
    page.getByRole("heading", { name: "Your content at a glance" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  await page.getByRole("button", { name: "Capture idea", exact: true }).click();
  await expect(page.getByLabel("Content title", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page
    .locator(".mobile-nav")
    .getByRole("button", { name: "More" })
    .click();
  await expect(
    page.locator(".mobile-more").getByRole("link", { name: "Settings" }),
  ).toBeVisible();
});

test("all workspace pages render on desktop and mobile", async ({ page }) => {
  await page.goto("/dashboard");
  await page
    .getByLabel("Workspace password")
    .fill(process.env.E2E_PASSWORD || "content-studio-local-2026");
  await page.getByRole("button", { name: "Enter your studio" }).click();
  await expect(page.getByText("Your studio at a glance")).toBeVisible();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 1050 });
  await page.screenshot({
    path: "test-results/dashboard-desktop.png",
    fullPage: true,
  });
  for (const path of [
    "ideas",
    "pipeline",
    "calendar",
    "published",
    "analytics",
    "performance",
    "deals",
    "rates",
    "settings",
  ]) {
    await page.goto("/" + path);
    await expect(
      page.getByRole("main").getByRole("heading", { level: 1 }),
    ).toBeVisible();
    await expect(page.locator(".skeleton")).toHaveCount(0);
    await expect(
      page.getByRole("alert").filter({ hasText: "Unable to synchronize" }),
    ).toHaveCount(0);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of [
    "dashboard",
    "ideas",
    "pipeline",
    "calendar",
    "published",
    "analytics",
    "performance",
    "deals",
    "rates",
    "settings",
  ]) {
    await page.goto("/" + path);
    await expect(
      page.getByRole("main").getByRole("heading", { level: 1 }),
    ).toBeVisible();
    await expect(page.locator(".skeleton")).toHaveCount(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      path + " fits mobile viewport",
    ).toBeTruthy();
    if (path === "dashboard")
      await page.screenshot({
        path: "test-results/dashboard-mobile.png",
        fullPage: true,
      });
  }
  expect(errors).toEqual([]);
});

test("offline reload reads last synced content and disables writes", async ({
  page,
  context,
}) => {
  await page.goto("/dashboard");
  await page
    .getByLabel("Workspace password")
    .fill(process.env.E2E_PASSWORD || "content-studio-local-2026");
  await page.getByRole("button", { name: "Enter your studio" }).click();
  await expect(page.getByText("Your studio at a glance")).toBeVisible();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller)
      await new Promise<void>((resolve) =>
        navigator.serviceWorker.addEventListener(
          "controllerchange",
          () => resolve(),
          { once: true },
        ),
      );
  });
  await page.reload();
  await expect(page.getByText("Your studio at a glance")).toBeVisible();
  await context.setOffline(true);
  try {
    await page.reload();
    await expect(page.getByText("Your studio at a glance")).toBeVisible();
    await expect(page.getByText(/Offline reading/)).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Capture idea", exact: true }),
    ).toBeDisabled();
  } finally {
    await context.setOffline(false);
  }
});


// Category suggestions are provided by the app, not browser autocomplete.
test('category picker lists, searches, and saves new categories', async ({page}) => {
  await page.goto('/dashboard');
  await page.getByLabel('Workspace password').fill(process.env.E2E_PASSWORD || 'content-studio-local-2026');
  await page.getByRole('button', {name:'Enter your studio'}).click();
  await expect(page.locator('.totals-grid')).toBeVisible();
  await page.getByRole('button', {name:'Capture idea',exact:true}).click();
  const category=page.getByRole('combobox',{name:'Category',exact:true});
  await category.click();
  await expect(page.getByRole('option',{name:'Cycling',exact:true})).toBeVisible();
  await category.fill('runn');
  await expect(page.getByRole('option',{name:'Running',exact:true})).toBeVisible();
  await category.press('ArrowDown');
  await category.press('Enter');
  await expect(category).toHaveValue('Running');
  await expect(page.getByRole('dialog')).toBeVisible();
  await category.fill('Category check '+Date.now());
  const newCategory=await category.inputValue();
  await page.getByRole('option',{name:'Tambah kategori “'+newCategory+'”',exact:true}).click();
  await page.getByLabel('Content title',{exact:true}).fill('Category picker verification');
  await page.getByRole('button',{name:'Save changes'}).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.getByRole('button',{name:'Capture idea',exact:true}).click();
  await page.getByRole('combobox',{name:'Category',exact:true}).click();
  await expect(page.getByRole('option',{name:newCategory,exact:true})).toBeVisible();
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:'artifacts/ui-refresh/category-picker-mobile.png'});
  await page.getByRole('combobox',{name:'Category',exact:true}).press('Escape');
  await expect(page.getByRole('listbox',{name:'Categories'})).not.toBeVisible();
  await expect(page.getByRole('dialog')).toBeVisible();
});

test('post links show in the idea and opening the editor never saves', async ({page}) => {
  const title='Linked post '+Date.now();
  let writes=0;
  page.on('request', request => {if(request.url().endsWith('/api/studio') && request.method()==='POST') writes++;});
  await page.goto('/dashboard');
  await page.getByLabel('Workspace password').fill(process.env.E2E_PASSWORD || 'content-studio-local-2026');
  await page.getByRole('button',{name:'Enter your studio'}).click();
  await expect(page.locator('.totals-grid')).toBeVisible();
  await page.getByRole('button',{name:'Capture idea',exact:true}).click();
  await page.getByLabel('Content title',{exact:true}).fill(title);
  await page.getByRole('button',{name:'Save changes'}).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.goto('/pipeline');
  await page.getByRole('heading',{name:title,exact:true}).click();
  await page.getByLabel('Production & performance notes').fill('Keep my unsaved draft');
  const before=writes;
  await page.getByRole('button',{name:'Add published post link',exact:true}).click();
  await expect(page.getByLabel('Instagram post link',{exact:true})).toBeVisible();
  expect(writes).toBe(before);
  await page.getByRole('button',{name:'Back to idea',exact:false}).click();
  await expect(page.getByLabel('Production & performance notes')).toHaveValue('Keep my unsaved draft');
  expect(writes).toBe(before);
  await page.getByRole('button',{name:'Add published post link',exact:true}).click();
  const url='https://www.instagram.com/reel/link-'+Date.now()+'/';
  await page.getByLabel('Instagram post link',{exact:true}).fill(url);
  await page.getByRole('button',{name:'Save post links'}).click();
  await expect(page.getByRole('link',{name:url,exact:true})).toBeVisible();
  await expect(page.getByLabel('Production & performance notes')).toHaveValue('Keep my unsaved draft');
  expect(writes).toBe(before+1);
  await page.getByRole('button',{name:'Save changes'}).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.getByLabel('Change stage for '+title,{exact:true})).toHaveValue('Published');
  await page.getByRole('heading',{name:title,exact:true}).click();
  await expect(page.getByRole('link',{name:url,exact:true})).toBeVisible();
  const saved=writes;
  await page.getByRole('button',{name:'Edit published post links',exact:true}).click();
  await expect(page.getByLabel('Instagram post link',{exact:true})).toHaveValue(url);
  expect(writes).toBe(saved);
  await page.getByRole('button',{name:'Back to idea',exact:false}).click();
  expect(writes).toBe(saved);
});

test('choosing Published opens the linked post form instead of an error', async ({page}) => {
  const title='Publish from pipeline '+Date.now();
  await page.goto('/dashboard');
  await page.getByLabel('Workspace password').fill(process.env.E2E_PASSWORD || 'content-studio-local-2026');
  await page.getByRole('button',{name:'Enter your studio'}).click();
  await expect(page.locator('.totals-grid')).toBeVisible();
  await page.getByRole('button',{name:'Capture idea',exact:true}).click();
  await page.getByLabel('Content title',{exact:true}).fill(title);
  await page.getByRole('button',{name:'Save changes'}).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.goto('/pipeline');
  await page.getByLabel('Change stage for '+title,{exact:true}).selectOption('Published');
  await expect(page.getByLabel('Instagram post link',{exact:true})).toBeVisible();
  await expect(page.getByLabel('Video title',{exact:true})).toHaveValue(title);
  await expect(page.getByLabel('TikTok post link',{exact:true})).toBeVisible();
  await expect(page.getByLabel('YouTube post link',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Close dialog'}).click();
  await expect(page.getByLabel('Change stage for '+title,{exact:true})).toHaveValue('Idea');
});

test('cancel idea requires a reason, persists it, stops plans, and can be restored', async ({page}) => {
  const title='Cancelled idea '+Date.now(),reason='Not relevant to my audience anymore';
  let writes=0;page.on('request',r=>{if(r.url().endsWith('/api/studio')&&r.method()==='POST')writes++;});
  await page.goto('/dashboard');
  await page.getByLabel('Workspace password').fill(process.env.E2E_PASSWORD || 'content-studio-local-2026');
  await page.getByRole('button',{name:'Enter your studio'}).click();
  await expect(page.locator('.totals-grid')).toBeVisible();
  await page.getByRole('button',{name:'Capture idea',exact:true}).click();
  await page.getByLabel('Content title',{exact:true}).fill(title);
  await page.getByRole('combobox',{name:'Production stage',exact:true}).selectOption('Filming');
  await page.getByLabel('Production & performance notes').fill('Keep my original notes');
  await page.getByRole('button',{name:'Save changes',exact:true}).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.goto('/calendar');
  await page.getByRole('button',{name:'Schedule',exact:true}).click();
  await page.getByLabel('Content to schedule').selectOption({label:title});
  await page.getByRole('button',{name:'Save changes',exact:true}).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.goto('/ideas');await page.getByLabel('Search content').fill(title);
  const card=page.locator('article').filter({has:page.getByRole('heading',{name:title,exact:true})});
  const before=writes;
  await card.getByRole('button',{name:'Cancel idea',exact:true}).click();
  await expect(page.getByRole('dialog')).toBeVisible();expect(writes).toBe(before);
  await expect(page.getByRole('button',{name:'Cancel idea',exact:true})).toBeDisabled();
  await page.getByRole('button',{name:'Keep idea',exact:true}).click();expect(writes).toBe(before);
  await card.getByRole('button',{name:'Cancel idea',exact:true}).click();
  await page.getByLabel('Cancellation reason',{exact:true}).fill(reason);
  await page.getByRole('button',{name:'Cancel idea',exact:true}).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(card.getByText('Cancelled',{exact:true})).toBeVisible();
  await expect(card.getByText(reason,{exact:false})).toBeVisible();
  await page.reload();await page.getByLabel('Search content').fill(title);
  await expect(card.getByText(reason,{exact:false})).toBeVisible();
  let cache=await page.evaluate(()=>JSON.parse(localStorage.getItem('cs-hosted-demo')!));
  const idea=cache.ideas.find((i:{title:string})=>i.title===title);
  expect(idea.cancellationReason).toBe(reason);expect(idea.notes).toBe('Keep my original notes');
  expect(cache.schedule.find((s:{contentId:string})=>s.contentId===idea.id).status).toBe('Cancelled');
  await page.getByLabel('Filter stage').selectOption('Cancelled');
  await expect(card).toBeVisible();
  await card.getByRole('button',{name:'Restore idea',exact:true}).click();
  await expect(card).not.toBeVisible();
  await page.getByLabel('Filter stage').selectOption('All stages');
  await expect(card.getByText('Filming',{exact:true})).toBeVisible();
  cache=await page.evaluate(()=>JSON.parse(localStorage.getItem('cs-hosted-demo')!));
  expect(cache.ideas.find((i:{id:string})=>i.id===idea.id).cancellationReason).toBe(reason);
  expect(cache.schedule.find((s:{contentId:string})=>s.contentId===idea.id).status).toBe('Cancelled');
});

test('pipeline cancellation prompts for a reason without saving on open', async ({page}) => {
  const title='Pipeline cancel '+Date.now();
  await page.setViewportSize({width:390,height:844});
  await page.goto('/dashboard');
  await page.getByLabel('Workspace password').fill(process.env.E2E_PASSWORD || 'content-studio-local-2026');
  await page.getByRole('button',{name:'Enter your studio'}).click();
  await expect(page.locator('.totals-grid')).toBeVisible();
  await page.getByRole('button',{name:'Capture idea',exact:true}).click();
  await page.getByLabel('Content title',{exact:true}).fill(title);
  await page.getByRole('button',{name:'Save changes',exact:true}).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.goto('/pipeline');
  const control=page.getByLabel('Change stage for '+title,{exact:true});
  await control.selectOption('Cancelled');
  await expect(page.getByLabel('Cancellation reason',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Keep idea',exact:true}).click();
  await expect(control).toHaveValue('Idea');
  await page.getByRole('heading',{name:title,exact:true}).click();
  await page.getByRole('button',{name:'Cancel idea',exact:true}).click();
  await expect(page.getByLabel('Cancellation reason',{exact:true})).toBeVisible();
  await page.getByLabel('Cancellation reason',{exact:true}).fill('No footage available');
  await page.getByRole('button',{name:'Save changes',exact:true}).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(control).toHaveValue('Cancelled');
});


test('platform versions stay in one card and analytics never mix platforms', async ({page}) => {
  test.setTimeout(120000);
  await page.goto('/dashboard');
  await page.getByLabel('Workspace password').fill(process.env.E2E_PASSWORD || 'content-studio-local-2026');
  const loginResponse=page.waitForResponse(r=>r.url().endsWith('/api/session') && r.request().method()==='POST');
  await page.getByRole('button',{name:'Enter your studio'}).click();
  if((await loginResponse).status()===429) {
    await expect.poll(async()=> (await page.request.post('/api/session',{headers:{Origin:new URL(page.url()).origin},data:{password:process.env.E2E_PASSWORD || 'content-studio-local-2026'}})).status(),{timeout:70000,intervals:[10000]}).toBe(200);
    await page.goto('/dashboard');
  }
  await expect(page.locator('.totals-grid')).toBeVisible();
  expect((await (await page.request.get('/api/studio')).json()).mode).toBe('demo');
  await page.evaluate(() => {
    const dataset=JSON.parse(localStorage.getItem('cs-hosted-demo') || localStorage.getItem('cs-offline')!);
    const date=(offset:number)=>{const d=new Date();d.setUTCDate(d.getUTCDate()+offset);return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta',year:'numeric',month:'2-digit',day:'2-digit'}).format(d)};
    dataset.videos=[{id:'platform-story',version:'demo-1',title:'Two versions of one story',category:'Workday',duration:'60',igUrl:'https://instagram.com/reel/version/',tiktokUrl:'https://tiktok.com/@creator/video/123',igDuration:'45',tiktokDuration:'70',igDate:date(-5),tiktokDate:date(-20)}];
    dataset.snapshots=[
      {id:'ig-old',version:'demo-1',videoId:'platform-story',title:'Two versions of one story',platform:'Instagram',date:date(-10),views:'3742',likes:'60',avgWatch:'30'},
      {id:'ig-new',version:'demo-1',videoId:'platform-story',title:'Two versions of one story',platform:'Instagram',date:date(-5),views:'3779',likes:'70',avgWatch:''},
      {id:'tt',version:'demo-1',videoId:'platform-story',title:'Two versions of one story',platform:'TikTok',date:date(-20),views:'245',likes:'4',avgWatch:'30'},
    ];
    dataset.mode='demo';dataset.persistence='browser';localStorage.setItem('cs-hosted-demo',JSON.stringify(dataset));
  });
  await page.goto('/published');
  const card=page.locator('.published-card');
  await expect(card).toHaveCount(1);
  const ig=card.getByRole('region',{name:'Instagram performance',exact:true});
  const tt=card.getByRole('region',{name:'TikTok performance',exact:true});
  await expect(ig).toContainText('3,779');await expect(ig).toContainText('45 sec');await expect(ig).toContainText('66.7%');
  await expect(tt).toContainText('245');await expect(tt).toContainText('70 sec');await expect(tt).toContainText('42.9%');
  await expect(ig).toContainText('Last available ·');
  await expect(tt).not.toContainText('Last available ·');
  await expect(card).not.toContainText('4,024');
  await card.getByText('Observation history (3)',{exact:true}).click();
  await card.getByLabel('Observation history platform').selectOption('TikTok');
  await expect(card.locator('.snapshot-line')).toHaveCount(1);
  await expect(card.locator('.snapshot-line')).toContainText('245 views');
  await card.getByRole('button',{name:'Edit details',exact:false}).click();
  await expect(page.getByText('Previous shared duration: 60 seconds (preserved).', {exact:false})).toBeVisible();
  await page.getByLabel('Instagram duration (seconds)',{exact:true}).fill('50');
  await page.getByLabel('TikTok duration (seconds)',{exact:true}).fill('75');
  await page.getByRole('button',{name:'Save changes',exact:true}).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.reload();
  await expect(ig).toContainText('50 sec');await expect(tt).toContainText('75 sec');
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('cs-hosted-demo')!));
  expect(saved.videos[0].duration).toBe('60');expect(saved.snapshots).toHaveLength(3);
  expect(saved.snapshots.find((s:{id:string})=>s.id==='ig-new').avgWatch).toBe('');
  await page.setViewportSize({width:390,height:844});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  await page.screenshot({path:'test-results/platform-card-mobile.png',fullPage:true});
  await page.goto('/dashboard');
  const tabs=page.getByRole('group',{name:'Analytics platform',exact:true});
  await expect(tabs.getByRole('button',{name:'Instagram',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.totals-grid')).toContainText('3,779');await expect(page.locator('.totals-grid')).not.toContainText('4,024');
  await tabs.getByRole('button',{name:'TikTok',exact:true}).click();
  await expect(page.locator('.totals-grid')).toContainText('245');await expect(page.locator('.analytics-table')).not.toContainText('Instagram');
  await page.goto('/analytics');
  await expect(page.getByRole('heading',{name:'TikTok analytics',exact:true})).toBeVisible();
  await expect(page.locator('.analytics-table tbody tr')).toHaveCount(1);
  await expect(page.locator('.analytics-table tbody tr')).toContainText('245');
  await expect(page.locator('.analytics-table tbody tr')).toContainText('40%');
  await page.reload();await expect(tabs.getByRole('button',{name:'TikTok',exact:true})).toHaveAttribute('aria-pressed','true');
  await tabs.getByRole('button',{name:'YouTube',exact:true}).click();
  await expect(page.locator('.analytics-table tbody tr')).toHaveCount(0);
  await expect(page.getByText('No recorded metrics in this date range.',{exact:true})).toBeVisible();
  await tabs.getByRole('button',{name:'Instagram',exact:true}).click();
  await expect(page.locator('.analytics-table tbody tr')).toHaveCount(1);
  await expect(page.locator('.analytics-table tbody tr')).toContainText('3,779');
});


test('performance tracker filters by date and saves explicit corrections with stable IDs', async ({page}) => {
  test.setTimeout(120000);
  await page.goto('/performance');
  await expect.poll(async()=> (await page.request.post('/api/session',{headers:{Origin:new URL(page.url()).origin},data:{password:process.env.E2E_PASSWORD || 'content-studio-local-2026'}})).status(),{timeout:70000,intervals:[10000]}).toBe(200);
  await page.reload();
  await expect(page.getByRole('heading',{name:'Performance tracker',exact:true})).toBeVisible();
  expect((await (await page.request.get('/api/studio')).json()).mode).toBe('demo');
  await page.getByRole('button',{name:'Add observation',exact:true}).click();
  await page.getByRole('combobox',{name:'Published video',exact:true}).selectOption({index:1});
  await page.getByRole('combobox',{name:'Platform',exact:true}).selectOption('Instagram');
  await page.getByLabel('Observation date · WIB',{exact:true}).fill('2001-01-01');
  await page.getByLabel('Views',{exact:true}).fill('0');
  await page.getByRole('button',{name:'Save changes',exact:true}).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.getByLabel('Observed from',{exact:true}).fill('2001-01-01');
  await page.getByLabel('Observed until',{exact:true}).fill('2001-01-03');
  const row=page.locator('.tracker-row');await expect(row).toHaveCount(1);await expect(row).toContainText('Instagram');
  const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('cs-hosted-demo')!).snapshots.find((s:{date:string})=>s.date==='2001-01-01'));
  let writes=0;page.on('request',r=>{if(r.url().endsWith('/api/studio')&&r.method()==='POST')writes++});
  await row.getByRole('button',{name:'Edit observation:',exact:false}).click();
  await expect(page.getByLabel('Views',{exact:true})).toHaveValue('0');
  await page.getByRole('button',{name:'Close dialog',exact:true}).click();expect(writes).toBe(0);
  await row.getByRole('button',{name:'Edit observation:',exact:false}).click();
  await page.getByRole('combobox',{name:'Platform',exact:true}).selectOption('TikTok');
  await page.getByLabel('Observation date · WIB',{exact:true}).fill('2001-01-02');
  await page.getByLabel('Views',{exact:true}).fill('245');
  await page.getByRole('button',{name:'Save correction',exact:true}).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();expect(writes).toBe(1);
  await expect(row).toContainText('TikTok');await expect(row).toContainText('2001-01-02');await expect(row).toContainText('245');
  await row.getByText('Correction history (1)',{exact:true}).click();await expect(row).toContainText('2001-01-01');await expect(row).toContainText('Instagram');
  await page.getByRole('combobox',{name:'Tracker platform',exact:true}).selectOption('Instagram');await expect(row).toHaveCount(0);
  await page.getByRole('combobox',{name:'Tracker platform',exact:true}).selectOption('TikTok');await expect(row).toHaveCount(1);
  await page.reload();await page.getByLabel('Observed from',{exact:true}).fill('2001-01-02');await page.getByLabel('Observed until',{exact:true}).fill('2001-01-02');await expect(row).toHaveCount(1);
  const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('cs-hosted-demo')!).snapshots.find((s:{date:string})=>s.date==='2001-01-02'));
  expect(after.id).toBe(before.id);expect(after.platform).toBe('TikTok');expect(JSON.parse(after.correctionHistory)[0].before.views).toBe('0');
  await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  await page.screenshot({path:'test-results/performance-tracker-mobile.png',fullPage:true});
  await page.goto('/published');
  await page.getByLabel('Search content').fill(after.title);
  const published=page.locator('.published-card').filter({has:page.getByRole('heading',{name:after.title,exact:true})});
  await published.locator('summary').click();
  await published.getByRole('button',{name:'Edit TikTok observation 2001-01-02',exact:true}).click();
  await expect(page.getByLabel('Views',{exact:true})).toHaveValue('245');
  await page.getByRole('button',{name:'Close dialog',exact:true}).click();expect(writes).toBe(1);
});


test('Instagram setup is explicit and does not sync on opening Settings', async ({page}) => {
  test.setTimeout(120000);
  await page.goto('/settings');
  await expect.poll(async()=> (await page.request.post('/api/session',{headers:{Origin:new URL(page.url()).origin},data:{password:process.env.E2E_PASSWORD || 'content-studio-local-2026'}})).status(),{timeout:70000,intervals:[10000]}).toBe(200);
  let syncs=0;page.on('request',r=>{if(r.url().endsWith('/api/instagram/sync'))syncs++});
  await page.reload();
  const panel=page.locator('.instagram-settings');
  await expect(panel.getByRole('heading',{name:'Instagram insights'})).toBeVisible({timeout:20000});
  await expect(panel.getByRole('button',{name:'Sync Instagram',exact:true})).toBeDisabled();
  await panel.getByRole('button',{name:'Connect Instagram',exact:true}).click();
  await expect(panel.getByRole('status')).toContainText('Instagram is not configured yet');
  expect(syncs).toBe(0);
  await page.setViewportSize({width:390,height:844});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  await panel.screenshot({path:'test-results/instagram-settings-mobile.png'});
});

test('System User validation stays in Settings and enables explicit sync', async ({page}) => {
  let connected=false, validations=0, syncs=0;
  await page.route('**/api/studio', async route => {
    if(route.request().method()!=='GET') throw new Error('Validation must not write studio data');
    const response=await route.fetch();
    const dataset=await response.json();
    return route.fulfill({json:{...dataset,mode:'live',writable:true}});
  });
  await page.route('**/api/instagram', async route => {
    if(route.request().method()==='POST') {
      validations++; connected=true;
      return route.fulfill({json:{connected:true,username:'creator'}});
    }
    return route.fulfill({json:{configured:true,connected,username:connected?'creator':'',expiresAt:null,connectionMethod:'system_user'}});
  });
  page.on('request', r=>{if(r.url().endsWith('/api/instagram/sync'))syncs++});
  await page.goto('/settings');
  await page.request.post('/api/session',{headers:{Origin:new URL(page.url()).origin},data:{password:process.env.E2E_PASSWORD || 'content-studio-local-2026'}});
  await page.reload();
  const panel=page.locator('.instagram-settings');
  await expect(panel.getByRole('button',{name:'Sync Instagram',exact:true})).toBeDisabled();
  expect(validations).toBe(0);
  await panel.getByRole('button',{name:'Validate Instagram connection',exact:true}).click();
  await expect(panel.getByRole('status')).toContainText('Connected to @creator');
  await expect(panel.getByRole('button',{name:'Sync Instagram',exact:true})).toBeEnabled();
  expect(page.url()).toContain('/settings');
  expect(validations).toBe(1);
  expect(syncs).toBe(0);
  await page.route('**/api/instagram/sync', async route => route.fulfill({json:{added:0,updated:1,unchanged:2,manualUpdated:1,unmatched:[]}}));
  const refreshed=page.waitForResponse(r=>r.url().endsWith('/api/studio') && r.request().method()==='GET');
  await panel.getByRole('button',{name:'Sync Instagram',exact:true}).click();
  await (await refreshed).finished();
  await expect(panel.getByRole('status')).toContainText('1 manual observations refreshed; previous values kept in correction history');
  expect(syncs).toBe(1);
});

test('TikTok sync is explicit, separate from Instagram and refreshes the workspace', async ({page}) => {
  test.setTimeout(120000);
  let syncs=0;
  await page.route('**/api/studio', async route => {
    if(route.request().method()!=='GET') throw Error('Unexpected workspace write');
    const response=await route.fetch(), dataset=await response.json();
    await route.fulfill({json:{...dataset,mode:'live',writable:true}});
  });
  await page.route('**/api/tiktok', route=>route.fulfill({json:{configured:true,connected:true,displayName:'TikTok Creator',expiresAt:Date.now()+86400000}}));
  await page.route('**/api/tiktok/sync', async route=>{
    syncs++;
    await route.fulfill({json:{added:0,updated:1,unchanged:0,manualUpdated:1,unmatched:[]}});
  });
  await page.goto('/settings');
  await expect.poll(async()=> (await page.request.post('/api/session',{headers:{Origin:new URL(page.url()).origin},data:{password:process.env.E2E_PASSWORD || 'content-studio-local-2026'}})).status(),{timeout:70000,intervals:[10000]}).toBe(200);
  await page.reload();
  const panel=page.locator('.tiktok-settings');
  await expect(panel.getByText('Connected to TikTok Creator.',{exact:true})).toBeVisible({timeout:20000});
  expect(syncs).toBe(0);
  const refreshed=page.waitForResponse(r=>r.url().endsWith('/api/studio')&&r.request().method()==='GET');
  await panel.getByRole('button',{name:'Sync TikTok',exact:true}).click();
  await (await refreshed).finished();
  await expect(panel.getByRole('status')).toContainText('1 manual observations refreshed');
  await expect(page.locator('.instagram-settings').getByRole('heading',{name:'Instagram insights'})).toBeVisible();
  expect(syncs).toBe(1);
  await page.setViewportSize({width:390,height:844});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  await panel.screenshot({path:'test-results/tiktok-settings-mobile.png'});
});

for (const tiktokFails of [false, true]) {
test(`published card sync uses one header icon for both platforms (${tiktokFails ? 'partial failure' : 'success'})`, async ({page}) => {
  test.setTimeout(120000);
  let refreshed=false, reads=0;
  const calls: {provider:string,videoId:string}[]=[];
  await page.route('**/api/studio', async route => {
    reads++;
    const response=await route.fetch(), dataset=await response.json();
    await route.fulfill({json:{...dataset, mode:'live',writable:true,
      videos:[{id:'VID-7bb88ac1-97a',version:'v1',title:'Refresh this story',category:'Lifestyle / Office Halloween',igUrl:'https://instagram.com/p/AbCd/',tiktokUrl:'https://www.tiktok.com/@me/video/123456789012',igDuration:'30',tiktokDuration:'30'},
        {id:'other-post',version:'v2',title:'Leave this story alone',igUrl:'https://instagram.com/p/Other/'}],
      snapshots:[{id:'ig',videoId:'VID-7bb88ac1-97a',version:'s1',platform:'Instagram',date:'2026-11-09',views:refreshed?'555':'100'}]}});
  });
  let release:()=>void=()=>{};
  const gate=new Promise<void>(resolve=>{release=resolve});
  await page.route('**/api/instagram/sync', async route=>{
    calls.push({provider:'instagram',...route.request().postDataJSON()});
    await gate; refreshed=true;
    await route.fulfill({json:{added:0,updated:1,unchanged:0,unmatched:[]}});
  });
  await page.route('**/api/tiktok/sync', async route=>{
    calls.push({provider:'tiktok',...route.request().postDataJSON()});
    await route.fulfill(tiktokFails ? {status:428,json:{error:'Reconnect TikTok in Settings.',reconnect:true}} : {json:{added:0,updated:1,unchanged:0,unmatched:[]}});
  });
  await page.goto('/published');
  await expect.poll(async()=> (await page.request.post('/api/session',{headers:{Origin:new URL(page.url()).origin},data:{password:process.env.E2E_PASSWORD || 'content-studio-local-2026'}})).status(),{timeout:70000,intervals:[10000]}).toBe(200);
  await page.reload();
  await page.getByLabel('Filter platform',{exact:true}).selectOption('Instagram');
  const card=page.locator('.published-card').filter({has:page.getByRole('heading',{name:'Refresh this story',exact:true})});
  const sync=card.getByRole('button',{name:'Sync Instagram & TikTok statistics for Refresh this story',exact:true});
  await expect(sync).toBeEnabled({timeout:20000});
  await expect(card.locator('.published-meta-actions button')).toHaveCount(1);
  await expect(card.getByRole('button',{name:/Refresh Instagram|Refresh TikTok/})).toHaveCount(0);
  await expect(sync).toHaveText('');
  await expect(sync).toHaveAttribute('title','Sync Instagram & TikTok');
  const beforeReads=reads;
  expect(calls).toHaveLength(0);
  await sync.click();
  await expect(sync).toBeDisabled();
  await expect(sync).toHaveAttribute('aria-busy','true');
  await expect(sync.locator('svg')).toHaveClass(/spin/);
  expect(calls).toEqual([{provider:'instagram',videoId:'VID-7bb88ac1-97a'}]);
  release();
  await expect(card.getByRole('status')).toContainText('Instagram: Synced');
  if (tiktokFails) await expect(card.getByRole('link',{name:'Reconnect in Settings'})).toHaveAttribute('href','/settings');
  else await expect(card.getByRole('status')).toContainText('TikTok: Synced');
  await expect(sync).toBeEnabled();
  await expect(card.getByRole('region',{name:'Instagram performance'})).toContainText('555');
  await expect(card.getByRole('region',{name:'TikTok performance'})).toHaveCount(0);
  expect(calls).toEqual([{provider:'instagram',videoId:'VID-7bb88ac1-97a'},{provider:'tiktok',videoId:'VID-7bb88ac1-97a'}]);
  expect(reads).toBe(beforeReads+1);
  await page.setViewportSize({width:390,height:844});
  const box=await sync.boundingBox();
  expect(box!.width).toBeGreaterThanOrEqual(44);expect(box!.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  await card.screenshot({path:`test-results/published-sync-${tiktokFails?'partial':'success'}-mobile.png`});
});
}

test('published card sync skips missing links and disables unsupported posts', async ({page})=>{
  test.setTimeout(120000);
  const calls:string[]=[];
  await page.route('**/api/studio',async route=>{
    const response=await route.fetch(), dataset=await response.json();
    await route.fulfill({json:{...dataset,mode:'live',writable:true,videos:[
      {id:'ig-only',version:'one',title:'Instagram only',igUrl:'https://instagram.com/p/One/'},
      {id:'yt-only',version:'two',title:'YouTube only',youtubeUrl:'https://youtube.com/watch?v=one'},
    ],snapshots:[]}});
  });
  await page.route('**/api/instagram/sync',route=>{calls.push('instagram');return route.fulfill({json:{unchanged:1,unmatched:[]}})});
  await page.route('**/api/tiktok/sync',route=>{calls.push('tiktok');return route.fulfill({json:{unchanged:1,unmatched:[]}})});
  await page.goto('/published');
  await expect.poll(async()=> (await page.request.post('/api/session',{headers:{Origin:new URL(page.url()).origin},data:{password:process.env.E2E_PASSWORD || 'content-studio-local-2026'}})).status(),{timeout:70000,intervals:[10000]}).toBe(200);
  await page.reload();
  const card=page.locator('.published-card').filter({has:page.getByRole('heading',{name:'Instagram only',exact:true})});
  await card.getByRole('button',{name:'Sync Instagram statistics for Instagram only',exact:true}).click();
  await expect(card.getByRole('status')).toContainText('Already up to date.');
  expect(calls).toEqual(['instagram']);
  const other=page.locator('.published-card').filter({has:page.getByRole('heading',{name:'YouTube only',exact:true})});
  await expect(other.locator('.published-sync-button')).toBeDisabled();
});

test('published card sync stops after an uncertain write without starting the next platform',async({page})=>{
  test.setTimeout(120000);
  const calls:string[]=[];
  await page.route('**/api/studio',async route=>{
    const response=await route.fetch(), dataset=await response.json();
    await route.fulfill({json:{...dataset,mode:'live',writable:true,videos:[{id:'uncertain',version:'one',title:'Uncertain story',igUrl:'https://instagram.com/p/One/',tiktokUrl:'https://www.tiktok.com/@me/video/123456789012'}],snapshots:[]}});
  });
  await page.route('**/api/instagram/sync',route=>{calls.push('instagram');return route.fulfill({status:503,json:{error:'The save result is uncertain. Reload to check.'}})});
  await page.route('**/api/tiktok/sync',route=>{calls.push('tiktok');return route.fulfill({json:{updated:1,unmatched:[]}})});
  await page.goto('/published');
  await expect.poll(async()=> (await page.request.post('/api/session',{headers:{Origin:new URL(page.url()).origin},data:{password:process.env.E2E_PASSWORD || 'content-studio-local-2026'}})).status(),{timeout:70000,intervals:[10000]}).toBe(200);
  await page.reload();
  const card=page.locator('.published-card');
  const sync=card.locator('.published-sync-button');
  await sync.click();
  await expect(card.getByRole('status')).toContainText('TikTok: Not started.');
  await expect(sync).toBeDisabled();
  await expect(sync).toHaveAttribute('title',/Reload to review/);
  expect(calls).toEqual(['instagram']);
});

test('calendar shows sheet planned ideas without writes, respects filters and avoids schedule duplicates',async({page})=>{
  test.setTimeout(120000);
  let writes=0;
  await page.route('**/api/studio',async route=>{
    if(route.request().method()!=='GET'){writes++;throw Error('Calendar must not write');}
    const response=await route.fetch(), dataset=await response.json();
    const date=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    const base={version:'one',platform:'All',category:'Work',status:'Idea',plannedDate:date};
    await route.fulfill({json:{...dataset,mode:'live',writable:true,ideas:[
      {...base,id:'planned',title:'Sheet calendar story'},
      {...base,id:'scheduled',title:'Already scheduled'},
      {...base,id:'cancelled',title:'Cancelled sheet plan',status:'Cancelled'},
      {...base,id:'archived',title:'Archived sheet plan',archived:'true'},
    ],videos:[],schedule:[{id:'s',version:'s1',contentId:'scheduled',title:'Already scheduled',date,time:'09:00',platform:'Instagram',status:'Scheduled'}]}});
  });
  await page.goto('/calendar');
  await expect.poll(async()=> (await page.request.post('/api/session',{headers:{Origin:new URL(page.url()).origin},data:{password:process.env.E2E_PASSWORD || 'content-studio-local-2026'}})).status(),{timeout:70000,intervals:[10000]}).toBe(200);
  await page.reload();
  const plan=page.getByRole('button',{name:'Planned idea: Sheet calendar story',exact:true});
  await expect(plan).toBeVisible({timeout:20000});
  await expect(page.getByRole('button',{name:'Planned idea: Already scheduled',exact:true})).toHaveCount(0);
  await expect(page.locator('.calendar-event')).toHaveCount(2);
  await plan.click();await expect(page.getByLabel('Content title',{exact:true})).toHaveValue('Sheet calendar story');
  await page.getByRole('button',{name:'Close dialog',exact:true}).click();expect(writes).toBe(0);
  await page.getByLabel('Filter platform',{exact:true}).selectOption('TikTok');
  await expect(page.locator('.idea-planned-event')).toHaveCount(2);
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:'test-results/calendar-sheet-plans-mobile.png',fullPage:true});
  expect(writes).toBe(0);
});

test('legacy ready-to-shoot ideas appear in Filming and opening the editor does not save',async({page})=>{
  test.setTimeout(120000);
  let writes=0;
  await page.route('**/api/studio',async route=>{
    if(route.request().method()!=='GET'){writes++;throw Error('Opening must not save');}
    const response=await route.fetch(), dataset=await response.json();
    await route.fulfill({json:{...dataset,mode:'live',writable:true,ideas:[{id:'legacy-film',version:'v1',title:'Ready for recording',status:'Ready to shot',platform:'All'}]}});
  });
  await page.goto('/pipeline');
  await expect.poll(async()=> (await page.request.post('/api/session',{headers:{Origin:new URL(page.url()).origin},data:{password:process.env.E2E_PASSWORD || 'content-studio-local-2026'}})).status(),{timeout:70000,intervals:[10000]}).toBe(200);
  await page.reload();
  const column=page.locator('.kanban-column').filter({has:page.getByRole('heading',{name:'Filming',exact:true})});
  await expect(column.getByRole('heading',{name:'Ready for recording',exact:true})).toBeVisible({timeout:20000});
  await expect(page.getByRole('heading',{name:'Ready to shot',exact:true})).toHaveCount(0);
  await column.getByRole('button',{name:'Ready for recording',exact:false}).click();
  const stageField=page.getByRole('combobox',{name:'Production stage',exact:true});
  await expect(stageField).toHaveValue('Filming');
  await expect(stageField.getByRole('option',{name:'Ready to shot',exact:true})).toHaveCount(0);
  await page.getByRole('button',{name:'Close dialog',exact:true}).click();
  expect(writes).toBe(0);
});

test('public policy pages are readable without exposing the workspace', async ({page, request}) => {
  await page.goto('/privacy');
  await expect(page.getByRole('heading',{name:'Privacy policy',exact:true})).toBeVisible();
  await page.goto('/terms');
  await expect(page.getByRole('heading',{name:'Terms of service',exact:true})).toBeVisible();
  expect((await request.get('/api/studio')).status()).toBe(401);
});
