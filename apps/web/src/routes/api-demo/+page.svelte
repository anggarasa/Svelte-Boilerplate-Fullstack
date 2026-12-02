<script lang="ts">
	import { authService, postsService, type Post } from '#lib/api/index.ts';
	import { getErrorMessage } from '#lib/api/errors.ts';
	import { revealChildren } from '#lib/animations/index.ts';
	import {
		Alert,
		Badge,
		Button,
		Card,
		Container,
		EmptyState,
		IconButton,
		Input,
		Modal,
		Pagination,
		Skeleton,
		Switch,
		Textarea
	} from '#lib/components/index.ts';
	import { config } from '#lib/config/env.ts';
	import { createQuery } from '#lib/hooks/query.svelte.ts';
	import { auth, toast } from '#lib/stores/index.ts';
	import { formatDate } from '#lib/utils/format.ts';

	const PAGE_SIZE = 6;

	let page = $state(1);
	let searchInput = $state('');
	let searchQuery = $state('');
	let mineOnly = $state(false);

	let debounceTimer: ReturnType<typeof setTimeout> | undefined;
	function onSearchInput() {
		clearTimeout(debounceTimer);
		debounceTimer = setTimeout(() => {
			page = 1;
			searchQuery = searchInput.trim();
		}, 250);
	}

	const posts = createQuery((signal) =>
		postsService.list(
			{
				page,
				limit: PAGE_SIZE,
				search: searchQuery || undefined,
				mine: mineOnly && auth.isAuthenticated ? true : undefined
			},
			{ signal }
		)
	);

	// Create form state
	let title = $state('');
	let body = $state('');
	let published = $state(true);
	let submitting = $state(false);

	// Edit modal state
	let editingPost = $state<Post | null>(null);
	let editOpen = $state(false);
	let editTitle = $state('');
	let editBody = $state('');
	let editPublished = $state(true);
	let savingEdit = $state(false);
	let deletingId = $state<string | null>(null);
	let verifyingMe = $state(false);
	let rotatingToken = $state(false);

	function canModify(post: Post): boolean {
		return !!auth.user && (post.authorId === auth.user.id || auth.user.role === 'ADMIN');
	}

	async function submitCreate(event: SubmitEvent) {
		event.preventDefault();
		submitting = true;
		try {
			const created = await postsService.create({ title, body, published });
			toast.success('Post created', `Saved "${created.title}" to PostgreSQL.`);
			title = '';
			body = '';
			published = true;
			page = 1;
			await posts.refetch();
		} catch (e) {
			toast.error('Could not create post', getErrorMessage(e));
		} finally {
			submitting = false;
		}
	}

	function openEdit(post: Post) {
		editingPost = post;
		editTitle = post.title;
		editBody = post.body;
		editPublished = post.published;
		editOpen = true;
	}

	async function submitEdit(event: SubmitEvent) {
		event.preventDefault();
		if (!editingPost) return;
		savingEdit = true;
		try {
			await postsService.update(editingPost.id, {
				title: editTitle,
				body: editBody,
				published: editPublished
			});
			toast.success('Post updated', 'Changes persisted in PostgreSQL.');
			editOpen = false;
			editingPost = null;
			await posts.refetch();
		} catch (e) {
			toast.error('Could not update post', getErrorMessage(e));
		} finally {
			savingEdit = false;
		}
	}

	async function removePost(post: Post) {
		deletingId = post.id;
		try {
			await postsService.remove(post.id);
			toast.info('Post deleted', `"${post.title}" was removed.`);
			await posts.refetch();
		} catch (e) {
			toast.error('Could not delete post', getErrorMessage(e));
		} finally {
			deletingId = null;
		}
	}

	async function verifyCurrentUser() {
		verifyingMe = true;
		try {
			const { user } = await authService.me();
			toast.success('Access token valid', `Verified as ${user.email} (${user.role}).`);
		} catch (e) {
			toast.error('Verification failed', getErrorMessage(e));
		} finally {
			verifyingMe = false;
		}
	}

	async function rotateTokens() {
		rotatingToken = true;
		try {
			const nextToken = await auth.refresh();
			if (nextToken) {
				toast.success('Tokens rotated', 'Issued a new JWT access token and refresh cookie.');
			} else {
				toast.error('Refresh failed', 'Could not rotate refresh token.');
			}
		} finally {
			rotatingToken = false;
		}
	}
</script>

<svelte:head><title>Posts &amp; API demo</title></svelte:head>

<Container class="py-12">
	<div class="flex flex-wrap items-end justify-between gap-4">
		<div>
			<h1 class="text-3xl font-bold tracking-tight">Posts &amp; API integration</h1>
			<p class="mt-2 text-muted">
				Live calls to <code>{config.apiUrl}</code> backed by Express, Prisma ORM and PostgreSQL.
			</p>
		</div>
		{#if auth.isAuthenticated && auth.user}
			<Badge variant="success">Signed in as {auth.user.email}</Badge>
		{:else}
			<Badge variant="neutral">Read-only guest mode</Badge>
		{/if}
	</div>

	<div class="mt-8 grid gap-8 lg:grid-cols-[1fr_21rem]">
		<section aria-labelledby="posts-heading">
			<div class="mb-4 flex flex-wrap items-center justify-between gap-3">
				<h2 id="posts-heading" class="text-xl font-semibold">Posts</h2>
				<div class="flex flex-wrap items-center gap-3">
					<div class="w-56">
						<Input
							aria-label="Search posts"
							icon="search"
							placeholder="Search title or body..."
							bind:value={searchInput}
							oninput={onSearchInput}
						/>
					</div>
					{#if auth.isAuthenticated}
						<Switch
							label="My posts"
							bind:checked={mineOnly}
							onchange={() => {
								page = 1;
							}}
						/>
					{/if}
				</div>
			</div>

			{#if posts.error}
				<Alert variant="danger" title="Request failed">
					{posts.error}
				</Alert>
				<Button class="mt-3" variant="outline" icon="refresh" onclick={() => posts.refetch()}>
					Retry
				</Button>
			{:else if posts.loading}
				<div class="grid gap-4 sm:grid-cols-2">
					{#each { length: PAGE_SIZE }, i (i)}<Skeleton class="h-40 rounded-2xl" />{/each}
				</div>
			{:else if posts.data?.data.length}
				{#key `${page}-${searchQuery}-${mineOnly}`}
					<ul class="grid gap-4 sm:grid-cols-2" use:revealChildren>
						{#each posts.data.data as post (post.id)}
							<li>
								<Card interactive class="flex h-full flex-col justify-between">
									<div>
										<div class="flex items-start justify-between gap-2">
											<Badge variant={post.published ? 'primary' : 'warning'}>
												{post.published ? 'Published' : 'Draft'}
											</Badge>
											{#if canModify(post)}
												<div class="flex items-center gap-1">
													<IconButton
														icon="edit-pencil"
														label="Edit post"
														size="sm"
														onclick={() => openEdit(post)}
													/>
													<IconButton
														icon="trash"
														label="Delete post"
														size="sm"
														disabled={deletingId === post.id}
														onclick={() => removePost(post)}
													/>
												</div>
											{/if}
										</div>
										<h3 class="mt-2 line-clamp-1 font-semibold">{post.title}</h3>
										<p class="mt-2 line-clamp-3 text-sm text-muted">{post.body}</p>
									</div>
									<p class="mt-4 text-xs text-muted">
										{post.author.name} · {formatDate(post.createdAt)}
									</p>
								</Card>
							</li>
						{/each}
					</ul>
				{/key}
				{#if posts.data.meta.totalPages > 1}
					<Pagination class="mt-6" bind:page totalPages={posts.data.meta.totalPages} />
				{/if}
			{:else}
				<EmptyState
					title="No posts found"
					description={searchQuery
						? 'Try clearing your search filter.'
						: 'Create the first post using the form on the right.'}
				/>
			{/if}
		</section>

		<aside class="flex flex-col gap-6">
			{#if auth.isAuthenticated && auth.user}
				<Card title="Create a post" description="POST /api/v1/posts (persisted in PostgreSQL).">
					<form class="flex flex-col gap-4" onsubmit={submitCreate}>
						<Input label="Title" minlength={3} maxlength={160} bind:value={title} required />
						<Textarea label="Body" minlength={1} bind:value={body} required />
						<Switch label="Published immediately" bind:checked={published} />
						<Button type="submit" loading={submitting} icon="plus">Create post</Button>
					</form>
				</Card>

				<Card
					title="JWT session tools"
					description="Inspect the active access token and rotate the httpOnly refresh cookie."
				>
					<div class="flex flex-col gap-2.5 text-sm">
						<p class="text-muted">
							User: <span class="font-medium text-foreground">{auth.user.name}</span> ({auth.user
								.role})
						</p>
						<div class="flex flex-wrap gap-2 pt-1">
							<Button
								variant="outline"
								size="sm"
								loading={verifyingMe}
								icon="check-circle"
								onclick={verifyCurrentUser}
							>
								Verify /me
							</Button>
							<Button
								variant="outline"
								size="sm"
								loading={rotatingToken}
								icon="refresh"
								onclick={rotateTokens}
							>
								Rotate token
							</Button>
						</div>
					</div>
				</Card>
			{:else}
				<Card
					title="Sign in to write posts"
					description="Creating, editing and deleting posts require a valid JWT access token."
				>
					<div class="flex flex-col gap-3">
						<p class="text-sm text-muted">
							Seeded account: <code>demo@example.com</code> / <code>Password123!</code>
						</p>
						<div class="flex gap-2">
							<Button href="/login" icon="log-in" class="flex-1">Sign in</Button>
							<Button href="/register" variant="outline" class="flex-1">Register</Button>
						</div>
					</div>
				</Card>
			{/if}
		</aside>
	</div>
</Container>

<Modal
	bind:open={editOpen}
	title="Edit post"
	description="Update this post via PATCH /api/v1/posts/:id."
>
	<form id="edit-post-form" class="flex flex-col gap-4" onsubmit={submitEdit}>
		<Input label="Title" minlength={3} maxlength={160} bind:value={editTitle} required />
		<Textarea label="Body" minlength={1} bind:value={editBody} required />
		<Switch label="Published" bind:checked={editPublished} />
	</form>
	{#snippet footer()}
		<Button variant="ghost" onclick={() => (editOpen = false)}>Cancel</Button>
		<Button type="submit" form="edit-post-form" loading={savingEdit} icon="check">
			Save changes
		</Button>
	{/snippet}
</Modal>
