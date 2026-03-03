import { Injectable, Inject } from '@nestjs/common';
import { Driver, Session, Record as Neo4jRecord } from 'neo4j-driver';
import { NEO4J_DRIVER } from './neo4j.module';

@Injectable()
export class Neo4jService {
  constructor(@Inject(NEO4J_DRIVER) private readonly driver: Driver) {}

  getSession(database?: string): Session {
    return this.driver.session({ database: database || 'neo4j' });
  }

  async read<T = Record<string, unknown>>(
    cypher: string,
    params?: Record<string, unknown>,
    database?: string,
  ): Promise<T[]> {
    const session = this.getSession(database);
    try {
      const result = await session.executeRead((tx) => tx.run(cypher, params));
      return result.records.map((record: Neo4jRecord) => record.toObject() as T);
    } finally {
      await session.close();
    }
  }

  async write<T = Record<string, unknown>>(
    cypher: string,
    params?: Record<string, unknown>,
    database?: string,
  ): Promise<T[]> {
    const session = this.getSession(database);
    try {
      const result = await session.executeWrite((tx) => tx.run(cypher, params));
      return result.records.map((record: Neo4jRecord) => record.toObject() as T);
    } finally {
      await session.close();
    }
  }

  async verifyConnectivity(): Promise<void> {
    await this.driver.verifyConnectivity();
  }
}
