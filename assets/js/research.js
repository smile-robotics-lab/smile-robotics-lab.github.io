(() => {
  const root = document.querySelector('#research.research-section');
  if (!root) return;

  const dialog = root.querySelector('.research-dialog');
  const body = dialog.querySelector('.dialog-body');
  const title = dialog.querySelector('#dialog-title');

  function publicationsFor(areaId) {
    return root.querySelector(`#publications-${areaId}`).content.cloneNode(true);
  }

  function videosFor(areaId, paperId) {
    const template = root.querySelector(`#videos-${areaId}`);
    if (!template) return document.createDocumentFragment();
    const content = template.content.cloneNode(true);
    if (paperId) {
      content.querySelectorAll('.research-video').forEach(video => {
        if (video.dataset.videoPaperId !== paperId) video.remove();
      });
    }
    return content.querySelector('.research-video') ? content : document.createDocumentFragment();
  }

  function stopVideos() {
    body.querySelectorAll('.video-media').forEach(media => {
      media.querySelectorAll('video').forEach(video => video.pause());
      media.querySelectorAll('iframe, video').forEach(player => player.remove());
      media.querySelector('.video-launch').hidden = false;
    });
  }

  function openDialog(heading, ...content) {
    stopVideos();
    title.textContent = heading;
    body.replaceChildren(...content);
    body.querySelectorAll('.detail-figure, .method-detail, .project-detail-visual').forEach(visual => {
      visual.classList.add('detail-dismiss');
      visual.setAttribute('role', 'button');
      visual.setAttribute('tabindex', '0');
      visual.setAttribute('aria-label', `Close ${heading} preview`);
      visual.setAttribute('title', 'Close preview');
    });
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  function showProject(projectId) {
    const project = root.querySelector(`#${projectId}`);
    const status = project.querySelector('.project-status').cloneNode(true);
    status.classList.add('project-detail-status');
    const visual = document.createElement('div');
    visual.className = 'project-detail-visual';
    visual.append(project.querySelector('.project-visual > div').cloneNode(true));
    openDialog(
      project.querySelector('h3').textContent,
      status,
      videosFor('assembly', project.dataset.paperId),
      visual,
      project.querySelector('.project-caption').cloneNode(true),
      project.querySelector('.project-meta').cloneNode(true)
    );
  }

  root.addEventListener('click', event => {
    const link = event.target.closest('a[data-publications], a[data-detail]');
    if (!link || !root.contains(link)) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (typeof dialog.showModal !== 'function') return;
    event.preventDefault();

    if (link.dataset.publications) {
      const template = root.querySelector(`#publications-${link.dataset.publications}`);
      openDialog(template.dataset.title, publicationsFor(link.dataset.publications));
    } else if (link.dataset.project) {
      showProject(link.dataset.project);
    } else {
      const areaId = link.dataset.detail;
      const figure = root.querySelector(`#research-detail-${areaId}`).content.cloneNode(true);
      figure.querySelector('figure').before(videosFor(areaId));
      const heading = root.querySelector(`#${areaId} .area-heading`).textContent.replace(/^\s*\d+\s*/, '').trim();
      if (areaId === 'planning') {
        figure.append(root.querySelector('#planning-method-detail').content.cloneNode(true));
      }
      openDialog(heading, figure, publicationsFor(areaId));
    }
  });

  body.addEventListener('click', event => {
    const button = event.target.closest('.video-launch');
    if (!button) return;
    const source = new URL(button.dataset.videoUrl, window.location.href);
    let player;
    if (button.dataset.videoProvider === 'file' && source.origin === window.location.origin) {
      player = document.createElement('video');
      player.src = source.href;
      player.controls = true;
      player.playsInline = true;
      player.preload = 'metadata';
      player.setAttribute('aria-label', `${button.dataset.videoTitle} video`);
    } else if (button.dataset.videoProvider === 'youtube' && source.hostname === 'www.youtube.com') {
      const videoId = source.searchParams.get('v');
      if (!/^[\w-]{11}$/.test(videoId || '')) return;
      const embed = new URL(`https://www.youtube-nocookie.com/embed/${videoId}`);
      embed.searchParams.set('autoplay', '1');
      embed.searchParams.set('rel', '0');
      embed.searchParams.set('playsinline', '1');
      player = document.createElement('iframe');
      player.src = embed.href;
      player.title = `${button.dataset.videoTitle} video`;
      player.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share';
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      player.allowFullscreen = true;
    } else {
      return;
    }
    stopVideos();
    button.hidden = true;
    button.closest('.video-media').append(player);
    player.focus();
    if (player.tagName === 'VIDEO') player.play().catch(() => {});
  });

  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (!dialog.open) stopVideos();
  });
  dialog.addEventListener('keydown', event => {
    if (event.target.matches('.detail-dismiss') && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      dialog.close();
    }
  });
  dialog.addEventListener('click', event => {
    if (event.target.closest('a, button, input, select, textarea, label, summary, [contenteditable], .publication-list li, .project-meta, .research-video')) return;
    if (!window.getSelection().isCollapsed) return;
    dialog.close();
  });
})();
