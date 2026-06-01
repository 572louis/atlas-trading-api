const express = require('express');
const cors = require('cors');
const { Client } = require('@notionhq/client');

const app = express();
app.use(cors());
app.use(express.json());

const notion = new Client({ auth: process.env.NOTION_API_KEY });
const DATABASE_ID = process.env.NOTION_DATABASE_ID;

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'atlas-trading-api' });
});

// Create or update a lead
app.post('/api/lead', async (req, res) => {
  try {
    const {
      leadId,
      prenom,
      email,
      telephone,
      instagram,
      strategie,
      temps,
      resultats,
      blocage,
      essaye,
      derniere_etape,
      termine,
    } = req.body;

    // Build properties object (only include non-empty fields)
    const properties = {};

    if (prenom) {
      properties['Prénom'] = { title: [{ text: { content: prenom } }] };
    }
    if (email) {
      properties['Email'] = { email: email };
    }
    if (telephone) {
      properties['Téléphone'] = { phone_number: telephone };
    }
    if (instagram) {
      properties['Instagram'] = { rich_text: [{ text: { content: instagram } }] };
    }
    if (strategie) {
      properties['Stratégie'] = { select: { name: strategie } };
    }
    if (temps) {
      properties['Temps de trading'] = { rich_text: [{ text: { content: temps } }] };
    }
    if (resultats) {
      properties['Résultats'] = { select: { name: resultats } };
    }
    if (blocage) {
      properties['Blocage'] = { rich_text: [{ text: { content: blocage } }] };
    }
    if (essaye) {
      properties['Déjà essayé'] = { rich_text: [{ text: { content: essaye } }] };
    }
    if (derniere_etape) {
      properties['Dernière étape'] = { number: derniere_etape };
    }

    properties['Statut funnel'] = {
      select: { name: termine ? 'Terminé' : 'En cours' },
    };

    if (leadId) {
      // Update existing page
      await notion.pages.update({
        page_id: leadId,
        properties,
      });
      res.json({ leadId, updated: true });
    } else {
      // Create new page
      const page = await notion.pages.create({
        parent: { database_id: DATABASE_ID },
        properties,
      });
      res.json({ leadId: page.id, created: true });
    }
  } catch (error) {
    console.error('Notion API error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log('Atlas Trading API running on port ' + PORT);
});
