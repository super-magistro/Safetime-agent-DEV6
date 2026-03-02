import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';

// --- 1. SCHÉMA GRAPHQL ---
const typeDefs = `#graphql
  type Event {
    id: ID!
    title: String!
    start: String!
    end: String!
    status: String
    movability: String
    is_protected: Boolean
  }

  type ConflictResponse {
    level: String
    message: String
    conflict_ids: [ID]
  }

  type DeleteResponse {
    success: Boolean
  }

  type Query {
    # Tool 1: Récupérer l'agenda avec filtres
    events(from: String!, to: String!): [Event]
    # Tool 2: Vérifier les conflits
    checkConflicts(start: String!, end: String!): ConflictResponse
  }

  type Mutation {
    # Tool 3: Créer
    createEvent(title: String!, start: String!, end: String!, status: String): Event
    # Tool 4: Modifier
    updateEvent(id: ID!, start: String!): Event
    # Tool 5: Supprimer
    deleteEvent(id: ID!): DeleteResponse
  }
`;

// --- 2. BASE DE DONNÉES SIMULÉE ---
let db_events = [
  {
    id: '1',
    title: 'Focus Stratégique (Sanctuarisé)',
    start: '2026-03-01T09:00:00Z',
    end: '2026-03-01T11:00:00Z',
    status: 'confirmed',
    movability: 'non_deplacable',
    is_protected: true // US #7
  }
];

// --- 3. RESOLVERS ---
const resolvers = {
  Query: {
    events: (_, { from, to }) => {
      console.log(`📡 Lecture agenda de ${from} à ${to}`);
      return db_events.filter(e => e.start >= from && e.start <= to);
    },
    checkConflicts: (_, { start, end }) => {
      const conflict = db_events.find(e => 
        (start >= e.start && start < e.end) || (end > e.start && end <= e.end)
      );
      
      if (conflict) {
        return {
          level: conflict.is_protected ? "hard" : "medium",
          message: `Conflit avec : ${conflict.title}`,
          conflict_ids: [conflict.id]
        };
      }
      return { level: "none", message: "Créneau libre", conflict_ids: [] };
    }
  },
  Mutation: {
    createEvent: (_, { title, start, end, status }) => {
      const newEvent = {
        id: String(db_events.length + 1),
        title,
        start,
        end: end || start, // Si pas de fin, on met la même heure
        status: status || 'confirmed',
        is_protected: false
      };
      db_events.push(newEvent);
      console.log(`✅ Événement créé : ${title}`);
      return newEvent;
    },
    updateEvent: (_, { id, start }) => {
      const eventIndex = db_events.findIndex(e => e.id === id);
      if (eventIndex === -1) throw new Error("Événement non trouvé");
      
      // US #7 : Bloquer la modification si protégé
      if (db_events[eventIndex].is_protected) {
        throw new Error("ACTION_INTERDITE: Ce créneau est protégé par le secrétariat.");
      }

      db_events[eventIndex].start = start;
      console.log(`🔄 Événement ${id} déplacé à ${start}`);
      return db_events[eventIndex];
    },
    deleteEvent: (_, { id }) => {
      db_events = db_events.filter(e => e.id !== id);
      return { success: true };
    }
  }
};

// --- 4. LANCEMENT ---
const server = new ApolloServer({ typeDefs, resolvers });
const { url } = await startStandaloneServer(server, { listen: { port: 4000 } });
console.log(`🚀 Serveur Apollo prêt sur : ${url}`);