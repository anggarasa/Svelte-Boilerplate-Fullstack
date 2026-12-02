<script lang="ts">
	import {
		Accordion,
		Alert,
		Avatar,
		Badge,
		Button,
		Card,
		Checkbox,
		Container,
		Dropdown,
		IconButton,
		Input,
		Modal,
		Pagination,
		Progress,
		Select,
		Skeleton,
		Spinner,
		Switch,
		Table,
		Tabs,
		Textarea,
		Tooltip,
		type Column
	} from '#lib/components/index.ts';
	import { reveal } from '#lib/animations/index.ts';
	import { toast } from '#lib/stores/index.ts';

	let name = $state('');
	let email = $state('');
	let message = $state('');
	let role = $state<string | number | null>('');
	let agree = $state(false);
	let notifications = $state(true);
	let modalOpen = $state(false);
	let loading = $state(false);
	let page = $state(3);
	let tab = $state('overview');

	const emailError = $derived(
		email && !/^\S+@\S+\.\S+$/.test(email) ? 'Enter a valid email address' : undefined
	);

	const people = [
		{ name: 'Ada Lovelace', role: 'Engineer', status: 'Active' },
		{ name: 'Grace Hopper', role: 'Admiral', status: 'Active' },
		{ name: 'Alan Turing', role: 'Researcher', status: 'Invited' }
	];
	const columns: Column<(typeof people)[number]>[] = [
		{ key: 'name', header: 'Name' },
		{ key: 'role', header: 'Role' },
		{ key: 'status', header: 'Status' }
	];

	async function fakeSubmit() {
		loading = true;
		await new Promise((r) => setTimeout(r, 1200));
		loading = false;
		toast.success('Saved', 'Your changes were saved successfully.');
	}
</script>

<svelte:head><title>Components</title></svelte:head>

{#snippet section(title: string)}
	<h2 class="mt-12 mb-4 text-xl font-semibold tracking-tight">{title}</h2>
{/snippet}

<Container class="py-12">
	<div use:reveal>
		<h1 class="text-3xl font-bold tracking-tight">Components</h1>
		<p class="mt-2 text-muted">Every custom component in <code>src/lib/components</code>.</p>
	</div>

	{@render section('Buttons')}
	<div class="flex flex-wrap items-center gap-3">
		<Button>Primary</Button>
		<Button variant="secondary">Secondary</Button>
		<Button variant="outline">Outline</Button>
		<Button variant="ghost">Ghost</Button>
		<Button variant="danger" icon="trash">Delete</Button>
		<Button iconRight="arrow-right">Continue</Button>
		<Button {loading} onclick={fakeSubmit}>Save changes</Button>
		<Button disabled>Disabled</Button>
		<Button size="sm">Small</Button>
		<Button size="lg">Large</Button>
		<Tooltip text="Copy to clipboard">
			<IconButton icon="copy" label="Copy" variant="outline" />
		</Tooltip>
	</div>

	{@render section('Form controls')}
	<div class="grid gap-6 md:grid-cols-2">
		<Card title="Contact" description="Validation runs as you type.">
			<form class="flex flex-col gap-4" onsubmit={(e) => (e.preventDefault(), fakeSubmit())}>
				<Input label="Name" icon="user" placeholder="Jane Doe" bind:value={name} required />
				<Input
					label="Email"
					type="email"
					icon="mail"
					placeholder="jane@example.com"
					bind:value={email}
					error={emailError}
				/>
				<Select
					label="Role"
					placeholder="Choose a role"
					bind:value={role}
					options={[
						{ value: 'dev', label: 'Developer' },
						{ value: 'design', label: 'Designer' },
						{ value: 'pm', label: 'Product manager' }
					]}
				/>
				<Textarea
					label="Message"
					hint="Tell us a little about your project."
					bind:value={message}
				/>
				<Checkbox
					bind:checked={agree}
					label="I agree to the terms"
					description="You can change this later."
				/>
				<Switch bind:checked={notifications} label="Email notifications" />
				<Button type="submit" {loading} disabled={!agree}>Send message</Button>
			</form>
		</Card>

		<div class="flex flex-col gap-4">
			<Alert variant="info" title="Heads up">Alerts support four variants.</Alert>
			<Alert variant="success" dismissible>Deployment finished.</Alert>
			<Alert variant="warning" title="Careful">This action cannot be undone.</Alert>
			<Alert variant="danger" title="Error">Failed to reach the server.</Alert>
		</div>
	</div>

	{@render section('Feedback')}
	<div class="flex flex-wrap items-center gap-3">
		<Button variant="outline" onclick={() => toast.success('Success', 'It worked!')}>
			Success toast
		</Button>
		<Button variant="outline" onclick={() => toast.error('Error', 'Something failed.')}>
			Error toast
		</Button>
		<Button variant="outline" onclick={() => toast.info('FYI', 'New version available.')}>
			Info toast
		</Button>
		<Button variant="outline" onclick={() => (modalOpen = true)}>Open modal</Button>
		<Spinner size={24} />
	</div>
	<div class="mt-6 grid gap-6 md:grid-cols-2">
		<Progress value={68} label="Upload progress" />
		<div class="flex items-center gap-3">
			<Skeleton class="size-10 rounded-full" />
			<div class="flex-1 space-y-2">
				<Skeleton class="h-3 w-2/3" /><Skeleton class="h-3 w-1/3" />
			</div>
		</div>
	</div>

	{@render section('Badges, avatars & menus')}
	<div class="flex flex-wrap items-center gap-3">
		<Badge>Neutral</Badge><Badge variant="primary">Primary</Badge><Badge variant="success">
			Success
		</Badge>
		<Badge variant="warning">Warning</Badge><Badge variant="danger">Danger</Badge><Badge
			variant="info"
		>
			Info
		</Badge>
		<Avatar name="Ada Lovelace" /><Avatar name="Grace Hopper" size="lg" />
		<Dropdown
			align="right"
			items={[
				{ label: 'Profile', icon: 'user', onselect: () => toast.info('Profile') },
				{ label: 'Settings', icon: 'settings' },
				{
					label: 'Sign out',
					icon: 'log-out',
					danger: true,
					onselect: () => toast.warning('Signed out')
				}
			]}
		>
			{#snippet trigger({ toggle, open, id })}
				<Button
					variant="outline"
					iconRight="nav-arrow-down"
					onclick={toggle}
					aria-haspopup="menu"
					aria-expanded={open}
					aria-controls={id}
				>
					Account
				</Button>
			{/snippet}
		</Dropdown>
	</div>

	{@render section('Tabs, accordion, table & pagination')}
	<Tabs
		bind:value={tab}
		items={[
			{ id: 'overview', label: 'Overview', icon: 'home' },
			{ id: 'activity', label: 'Activity', icon: 'bell' },
			{ id: 'settings', label: 'Settings', icon: 'settings' }
		]}
	>
		{#snippet panel(id)}
			<p class="text-sm text-muted">
				Content for the <strong class="text-foreground">{id}</strong> tab.
			</p>
		{/snippet}
	</Tabs>

	<Accordion
		class="mt-6"
		items={[
			{
				title: 'What is included?',
				content: 'Svelte 5, Tailwind v4, TypeScript, GSAP, Motion, Lenis and Iconoir.',
				open: true
			},
			{
				title: 'Is it SSR?',
				content: 'No — it is a static single-page app that talks to your API from the browser.'
			}
		]}
	/>

	<Table class="mt-6" {columns} rows={people}>
		<!-- columns above use default cells -->
	</Table>
	<Pagination class="mt-4" bind:page totalPages={12} />
</Container>

<Modal
	bind:open={modalOpen}
	title="Confirm action"
	description="This is a native <dialog> with motion."
>
	<p class="text-sm text-muted">Press Esc, click the backdrop or use a button to close.</p>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (modalOpen = false)}>Cancel</Button>
		<Button onclick={() => ((modalOpen = false), toast.success('Confirmed'))}>Confirm</Button>
	{/snippet}
</Modal>
