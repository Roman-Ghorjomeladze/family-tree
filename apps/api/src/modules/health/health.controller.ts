import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { Public } from '../../common/decorators/public.decorator';
import { Neo4jService } from '../../database/neo4j.service';

@SkipThrottle()
@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly neo4jService: Neo4jService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Health check' })
  async check() {
    const checks: Record<string, string> = {};

    try {
      await this.neo4jService.verifyConnectivity();
      checks.neo4j = 'ok';
    } catch {
      checks.neo4j = 'error';
    }

    return {
      status: Object.values(checks).every((v) => v === 'ok') ? 'ok' : 'degraded',
      checks,
      timestamp: new Date().toISOString(),
    };
  }
}
