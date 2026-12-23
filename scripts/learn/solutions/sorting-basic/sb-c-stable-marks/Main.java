import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        List<String[]> r = new ArrayList<>();
        for (int i = 0; i < n; i++) r.add(br.readLine().trim().split("\\s+"));
        r.sort((x, y) -> Integer.parseInt(y[1]) - Integer.parseInt(x[1]));   // List.sort is stable
        StringBuilder sb = new StringBuilder();
        for (String[] p : r) sb.append(p[0]).append(' ').append(p[1]).append('\n');
        System.out.print(sb);
    }
}
