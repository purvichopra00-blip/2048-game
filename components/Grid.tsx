// ============================================================
// Grid Component – Game board with tiles
// ============================================================

import React, { useMemo } from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import type { Tile as TileType, GridSize, TileTheme } from '../engine/types';
import TileComponent from './Tile';
import { Colors } from '../constants/colors';

interface Props {
  grid: (TileType | null)[][];
  gridSize: GridSize;
  theme: TileTheme;
  animationKey: number;
}

const GRID_PADDING = 8;
const GRID_GAP = 6;

export default function Grid({ grid, gridSize, theme, animationKey }: Props) {
  const screenWidth = Dimensions.get('window').width;
  const gridWidth = Math.min(screenWidth - 32, 400);
  const cellSize =
    (gridWidth - GRID_PADDING * 2 - GRID_GAP * (gridSize - 1)) / gridSize;

  // Collect all tiles from the grid
  const tiles = useMemo(() => {
    const result: TileType[] = [];
    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        const tile = grid[r]?.[c];
        if (tile) result.push(tile);
      }
    }
    return result;
  }, [grid, gridSize, animationKey]);

  // Empty cell placeholders
  const cells = useMemo(() => {
    const result: { row: number; col: number }[] = [];
    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        result.push({ row: r, col: c });
      }
    }
    return result;
  }, [gridSize]);

  return (
    <View
      style={[
        styles.container,
        {
          width: gridWidth,
          height: gridWidth,
          borderRadius: 16,
          padding: GRID_PADDING,
        },
      ]}
    >
      {/* Empty cell backgrounds */}
      {cells.map(({ row, col }) => (
        <View
          key={`cell-${row}-${col}`}
          style={[
            styles.cell,
            {
              width: cellSize,
              height: cellSize,
              borderRadius: cellSize * 0.15,
              left: GRID_PADDING + col * (cellSize + GRID_GAP),
              top: GRID_PADDING + row * (cellSize + GRID_GAP),
            },
          ]}
        />
      ))}

      {/* Tiles */}
      {tiles.map((tile) => (
        <TileComponent
          key={tile.id}
          tile={tile}
          gridSize={gridSize}
          theme={theme}
          cellSize={cellSize}
          gap={GRID_GAP}
          padding={GRID_PADDING}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.bgGrid,
    position: 'relative',
    alignSelf: 'center',
    borderWidth: 2,
    borderColor: '#A8998A', // Slightly darker than grid bg
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
  },
  cell: {
    position: 'absolute',
    backgroundColor: Colors.bgCell,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
});
