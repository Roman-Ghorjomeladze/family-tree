import { Module, Global, OnModuleDestroy, Inject } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import neo4j, { Driver } from 'neo4j-driver';
import { Neo4jService } from './neo4j.service';
import { NEO4J_DRIVER } from './neo4j.constants';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: NEO4J_DRIVER,
      useFactory: (config: ConfigService): Driver => {
        return neo4j.driver(
          config.get<string>('neo4j.uri', 'bolt://localhost:7687'),
          neo4j.auth.basic(
            config.get<string>('neo4j.username', 'neo4j'),
            config.get<string>('neo4j.password', 'password'),
          ),
        );
      },
      inject: [ConfigService],
    },
    Neo4jService,
  ],
  exports: [NEO4J_DRIVER, Neo4jService],
})
export class Neo4jModule implements OnModuleDestroy {
  constructor(@Inject(NEO4J_DRIVER) private readonly driver: Driver) {}

  async onModuleDestroy() {
    await this.driver.close();
  }
}
