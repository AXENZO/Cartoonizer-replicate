<script>
  let originalImage = "";
  let cartoonResults = [];
  let selectedCartoon = "";
  let loading = false;

  function handleFileChange(event) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        originalImage = reader.result;
      };
      reader.readAsDataURL(file);
    }
  }

  async function cartoonize() {
    if (!originalImage) {
      alert("Please upload an image first!");
      return;
    }

    loading = true;
    cartoonResults = [];
    selectedCartoon = "";

    const res = await fetch("/api/cartoonize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageBase64: originalImage }),
    });

    const data = await res.json();
    loading = false;

    if (data.results) {
      cartoonResults = data.results.filter(r => r.url);
    } else {
      alert("Failed to generate cartoon images.");
    }
  }

  function selectCartoon(url) {
    selectedCartoon = url;
  }
</script>

<div class="container">
  <h1>👶 Baby Cartoonizer</h1>

  <div class="card">
    <input type="file" accept="image/*" on:change={handleFileChange} />
    <button on:click={cartoonize} disabled={loading}>
      {loading ? "Processing..." : "Generate Baby Cartoons"}
    </button>
    {#if loading}
      <div class="spinner"></div>
    {/if}
  </div>

  {#if cartoonResults.length}
    <h3>Choose Your Favorite Style</h3>
    <div class="styles">
      {#each cartoonResults as result}
        <div class="style-option" on:click={() => selectCartoon(result.url)}>
          <img src={result.url} alt={result.style} class:selected={selectedCartoon === result.url}/>
          <p>{result.style}</p>
        </div>
      {/each}
    </div>
  {/if}

  {#if selectedCartoon}
    <div class="final-preview">
      <h3>🎉 Your Selected Cartoon</h3>
      <img src={selectedCartoon} alt="Selected Cartoon" />
      <a href={selectedCartoon} download="baby-cartoon.jpg" class="download">⬇️ Download</a>
    </div>
  {/if}
</div>

<style>
  body {
    margin: 0;
    font-family: 'Poppins', Arial, sans-serif;
    background: linear-gradient(to bottom right, #fdfbfb, #ebedee);
    color: #333;
  }

  .container {
    max-width: 900px;
    margin: 0 auto;
    padding: 30px 20px;
    text-align: center;
  }

  h1 {
    font-size: 2.2rem;
    color: #4f46e5;
    margin-bottom: 20px;
    text-shadow: 1px 1px 4px rgba(0,0,0,0.1);
  }

  .card {
    background: #fff;
    padding: 20px;
    border-radius: 14px;
    box-shadow: 0 6px 18px rgba(0,0,0,0.1);
    margin-bottom: 25px;
  }

  input[type="file"],
  button {
    width: 100%;
    padding: 12px;
    margin: 8px 0;
    border-radius: 8px;
    border: 1px solid #ddd;
    font-size: 1rem;
  }

  button {
    background: #4f46e5;
    color: white;
    border: none;
    cursor: pointer;
    font-weight: bold;
    transition: all 0.3s ease;
  }
  button:hover:not(:disabled) {
    background: #3730a3;
    transform: scale(1.03);
  }
  button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .spinner {
    margin: 15px auto;
    border: 5px solid #eee;
    border-top: 5px solid #4f46e5;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    animation: spin 1s linear infinite;
  }
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  .styles {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 20px;
    margin-top: 20px;
  }

  .style-option {
    cursor: pointer;
    border: 3px solid transparent;
    border-radius: 12px;
    overflow: hidden;
    transition: border 0.3s, transform 0.3s;
    background: #fff;
    box-shadow: 0 4px 12px rgba(0,0,0,0.08);
    padding: 8px;
  }
  .style-option:hover {
    border: 3px solid #4f46e5;
    transform: translateY(-5px);
  }
  .style-option img {
    width: 100%;
    max-width: 150px;
    height: auto;
    border-radius: 8px;
  }
  .style-option img.selected {
    border: 4px solid #22c55e;
  }
  .style-option p {
    margin-top: 8px;
    font-size: 0.95rem;
    font-weight: 600;
    color: #333;
  }

  .final-preview {
    margin-top: 30px;
    text-align: center;
    background: #fff;
    padding: 20px;
    border-radius: 14px;
    box-shadow: 0 6px 18px rgba(0,0,0,0.1);
  }
  .final-preview h3 {
    margin-bottom: 15px;
    color: #4f46e5;
  }
  .final-preview img {
    max-width: 400px;
    max-height: 400px;
    width: 100%;
    border-radius: 12px;
    object-fit: contain;
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  }

  .download {
    display: inline-block;
    margin-top: 12px;
    padding: 10px 16px;
    background: #4f46e5;
    color: white;
    font-weight: bold;
    text-decoration: none;
    border-radius: 8px;
    transition: background 0.3s;
  }
  .download:hover {
    background: #3730a3;
  }

  /* 📱 Mobile adjustments */
  @media (max-width: 600px) {
    h1 {
      font-size: 1.6rem;
    }
    .final-preview img {
      max-width: 100%;
      max-height: 300px;
    }
    .styles {
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
  }
</style>
