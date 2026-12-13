(function () {
  const fieldRows = {
    image: document.querySelector('.form-row.field-image'),
    imagePreview: document.querySelector('.form-row.field-image_preview'),
    video: document.querySelector('.form-row.field-video'),
    youtube: document.querySelector('.form-row.field-youtube_url'),
  };

  function updateMediaFields() {
    const type = document.querySelector('#id_media_type')?.value;
    if (!type) return;
    fieldRows.image?.classList.toggle('hidden', type !== 'PHOTO');
    fieldRows.imagePreview?.classList.toggle('hidden', type !== 'PHOTO');
    fieldRows.video?.classList.toggle('hidden', type !== 'VIDEO');
    fieldRows.youtube?.classList.toggle('hidden', type !== 'YOUTUBE');
  }

  document.addEventListener('DOMContentLoaded', function () {
    const selector = document.querySelector('#id_media_type');
    selector?.addEventListener('change', updateMediaFields);
    updateMediaFields();
  });
})();